import socket
import threading
import time
from dnslib import DNSRecord, DNSHeader, RR, A, AAAA, QTYPE
from app.config import config
from app.models import DNSQueryData, ServerStats
from app.filter import DomainFilter, normalize_domain
from app.cache import dns_cache
from app.resolver import upstream_resolver
from app.logger import log_request_event, dns_logger

class DNSServer:
    def __init__(
        self,
        host: str = None,
        port: int = None,
        filter_engine: DomainFilter = None
    ):
        self.host = host if host is not None else config.host
        self.port = port if port is not None else config.port
        self.filter = filter_engine if filter_engine is not None else DomainFilter()
        self.stats = ServerStats()
        self.running = False
        self.sock: socket.socket | None = None
        self.thread: threading.Thread | None = None

    def start(self, block_until_stopped: bool = False):
        """Starts the UDP DNS Server thread."""
        if self.running:
            return

        self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        bound = False
        target_ports = [self.port, 5354, 5355, 53535, 0]
        for p in target_ports:
            try:
                self.sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
                self.sock.bind((self.host, p))
                self.port = self.sock.getsockname()[1]
                bound = True
                break
            except OSError:
                if self.sock:
                    try:
                        self.sock.close()
                    except Exception:
                        pass
                continue

        if not bound:
            dns_logger.error("Could not bind UDP DNS server to any available port.")
            return

        self.running = True
        self._print_banner()

        self.thread = threading.Thread(target=self._listen_loop, daemon=True)
        self.thread.start()

        if block_until_stopped:
            try:
                while self.running:
                    time.sleep(0.5)
            except KeyboardInterrupt:
                self.stop()

    def stop(self):
        """Stops the UDP DNS Server."""
        self.running = False
        if self.sock:
            try:
                self.sock.close()
            except Exception:
                pass
        dns_logger.info("DNSGuard Filter Engine Server stopped.")

    def _print_banner(self):
        print("=" * 48)
        print("        DNSGuard AI DNS Filter Engine")
        print("=" * 48)
        print(f"Status:          RUNNING")
        print(f"Host:            {self.host}")
        print(f"Port:            {self.port}")
        print(f"Upstream DNS:    {', '.join(config.upstream_resolvers)}")
        print(f"Blocklist:       ENABLED ({len(self.filter.blocklist)} entries)")
        print(f"Allowlist:       ENABLED ({len(self.filter.allowlist)} entries)")
        print(f"Cache:           ENABLED ({config.cache_default_ttl}s TTL)")
        print("=" * 48)
        print("Waiting for DNS requests...\n")

    def _listen_loop(self):
        while self.running:
            try:
                data, addr = self.sock.recvfrom(4096)
                client_ip = addr[0]
                # Process each query in worker thread
                threading.Thread(
                    target=self._handle_request,
                    args=(data, addr, client_ip),
                    daemon=True
                ).start()
            except Exception as e:
                if not self.running:
                    break

    def _handle_request(self, raw_data: bytes, addr: tuple[str, int], client_ip: str):
        try:
            self.stats.total_queries += 1

            # 1. Parse DNS Packet
            try:
                request = DNSRecord.parse(raw_data)
                tx_id = request.header.id
                raw_qname = str(request.q.qname)
                domain = normalize_domain(raw_qname)
                query_type_id = request.q.qtype
                query_type = QTYPE.get(query_type_id, str(query_type_id))
            except Exception as parse_err:
                dns_logger.error(f"Malformed DNS packet from {client_ip}: {parse_err}")
                self._send_response(self._build_error_response(0, 1), addr)  # FORMERR
                return

            query_data = DNSQueryData(
                transaction_id=tx_id,
                client_ip=client_ip,
                domain=domain,
                query_type=query_type
            )

            # Start tracking query response latency
            start_time = time.time()

            # 2. Evaluate Filter Policy (Allowlist / Blocklist / Custom user rules)
            decision = self.filter.evaluate(domain, client_ip)

            # 3. Handle BLOCKED Request
            if decision.decision == "BLOCK":
                self.stats.blocked_count += 1
                block_pkt = self._build_block_response(request, query_type_id)
                self._send_response(block_pkt, addr)
                print(f"[BLOCK] {domain:<30} (Reason: {decision.reason})")
                response_time = (time.time() - start_time) * 1000
                log_request_event(client_ip, domain, query_type, "BLOCK", decision.reason, cache_status="MISS", response_time=response_time)
                return

            # 4. Handle ALLOWED Request -> Check Cache
            cached_resp = dns_cache.get(domain, query_type)
            if cached_resp:
                self.stats.cache_hits += 1
                self.stats.allowed_count += 1
                resp_pkt = self._rewrite_transaction_id(cached_resp, tx_id)
                self._send_response(resp_pkt, addr)
                print(f"[CACHE] {domain:<30} (Hit)")
                response_time = (time.time() - start_time) * 1000
                log_request_event(client_ip, domain, query_type, "ALLOW", "CACHE_HIT", cache_status="HIT", response_time=response_time)
                return

            self.stats.cache_misses += 1

            # 5. Cache Miss -> Forward to Upstream Resolver
            upstream_resp, upstream_ip = upstream_resolver.resolve(raw_data)

            response_time = (time.time() - start_time) * 1000

            if upstream_resp:
                self.stats.allowed_count += 1
                ttl = upstream_resolver.extract_ttl_from_response(upstream_resp)
                dns_cache.set(domain, query_type, upstream_resp, ttl=ttl)

                resp_pkt = self._rewrite_transaction_id(upstream_resp, tx_id)
                self._send_response(resp_pkt, addr)
                print(f"[ALLOW] {domain:<30} (Upstream: {upstream_ip})")
                log_request_event(client_ip, domain, query_type, "ALLOW", decision.reason, cache_status="MISS", upstream=upstream_ip, response_time=response_time)
            else:
                self.stats.upstream_failures += 1
                servfail_pkt = self._build_error_response(tx_id, 2)  # SERVFAIL
                self._send_response(servfail_pkt, addr)
                dns_logger.error(f"[FAIL] Upstream resolution failed for {domain}")
                log_request_event(client_ip, domain, query_type, "ALLOW_FAILED", "UPSTREAM_UNAVAILABLE", cache_status="MISS", response_time=response_time)

        except Exception as err:
            dns_logger.error(f"Unexpected error handling query: {err}")

    def _send_response(self, data: bytes, addr: tuple[str, int]):
        if self.sock and self.running:
            try:
                self.sock.sendto(data, addr)
            except Exception as e:
                dns_logger.error(f"Failed to send DNS response to {addr}: {e}")

    def _build_block_response(self, request: DNSRecord, query_type_id: int) -> bytes:
        """Constructs a valid DNS A/AAAA block response (sinkhole IP 0.0.0.0 or ::)."""
        reply = request.reply()
        sinkhole_ip = config.block_response_ip

        if query_type_id == QTYPE.AAAA:
            reply.add_answer(RR(rname=request.q.qname, rtype=QTYPE.AAAA, rdata=AAAA("::"), ttl=60))
        else:
            reply.add_answer(RR(rname=request.q.qname, rtype=QTYPE.A, rdata=A(sinkhole_ip), ttl=60))

        return reply.pack()

    def _build_error_response(self, tx_id: int, rcode: int) -> bytes:
        """Constructs a DNS header error response (1=FORMERR, 2=SERVFAIL, 3=NXDOMAIN)."""
        reply = DNSRecord(DNSHeader(id=tx_id, rcode=rcode))
        return reply.pack()

    def _rewrite_transaction_id(self, raw_resp: bytes, tx_id: int) -> bytes:
        """Rewrites the 16-bit transaction ID in a DNS packet header."""
        if len(raw_resp) >= 2:
            return tx_id.to_bytes(2, byteorder="big") + raw_resp[2:]
        return raw_resp

    def get_health_status(self) -> dict:
        """Returns health status & telemetry dictionary for Group 3 API integration."""
        stats_dict = self.stats.to_dict()
        stats_dict.update({
            "host": self.host,
            "port": self.port,
            "upstream_resolvers": config.upstream_resolvers,
            "blocklist_count": len(self.filter.blocklist),
            "allowlist_count": len(self.filter.allowlist),
            "cache_entries": dns_cache.size()
        })
        return stats_dict

if __name__ == "__main__":
    server = DNSServer()
    server.start(block_until_stopped=True)
