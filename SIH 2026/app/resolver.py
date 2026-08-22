import socket
from dnslib import DNSRecord, QTYPE
from app.config import config

class UpstreamResolver:
    def __init__(self, resolvers: list[str] = None, timeout: float = None):
        self.resolvers = resolvers if resolvers is not None else config.upstream_resolvers
        self.timeout = timeout if timeout is not None else config.upstream_timeout

    def resolve(self, raw_data: bytes) -> tuple[bytes | None, str]:
        """
        Forwards DNS raw query bytes to configured upstream DNS servers.
        Returns tuple of (response_bytes, upstream_ip).
        If all upstreams fail or timeout, returns (None, "FAILED").
        """
        for upstream_ip in self.resolvers:
            try:
                sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
                sock.settimeout(self.timeout)
                sock.sendto(raw_data, (upstream_ip, 53))
                response_data, _ = sock.recvfrom(4096)
                sock.close()

                if response_data and len(response_data) >= 12:
                    return response_data, upstream_ip
            except (socket.timeout, OSError) as e:
                # Upstream unreachable or timed out -> try next upstream
                continue
            except Exception as e:
                print(f"[Upstream Resolver Error] Query to {upstream_ip} failed: {e}")
                continue

        return None, "FAILED"

    def extract_ttl_from_response(self, response_bytes: bytes) -> int:
        """Extracts minimum TTL from DNS answer section RR records."""
        try:
            record = DNSRecord.parse(response_bytes)
            ttls = [rr.ttl for rr in record.rr if hasattr(rr, "ttl") and rr.ttl > 0]
            if ttls:
                return min(ttls)
        except Exception:
            pass
        return config.cache_default_ttl

upstream_resolver = UpstreamResolver()
