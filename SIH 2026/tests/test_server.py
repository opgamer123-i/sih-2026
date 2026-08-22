import socket
import time
import pytest
from dnslib import DNSRecord, QTYPE
from app.server import DNSServer
from app.filter import DomainFilter

@pytest.fixture(scope="module")
def dns_server_instance(tmp_path_factory):
    tmp_dir = tmp_path_factory.mktemp("dns_test_data")
    block_file = tmp_dir / "blocklist.txt"
    allow_file = tmp_dir / "allowlist.txt"

    block_file.write_text("blocked.test\nphishing-example.test\n")
    allow_file.write_text("google.com\nsafe-example.test\n")

    filter_engine = DomainFilter(blocklist_path=block_file, allowlist_path=allow_file)
    server = DNSServer(host="127.0.0.1", port=53535, filter_engine=filter_engine)
    server.start()
    time.sleep(0.3)

    yield server

    server.stop()

def send_udp_dns_query(domain: str, port: int = 53535) -> DNSRecord:
    req = DNSRecord.question(domain)
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.settimeout(2.5)
    sock.sendto(req.pack(), ("127.0.0.1", port))
    resp_data, _ = sock.recvfrom(4096)
    sock.close()
    return DNSRecord.parse(resp_data)

def test_server_health_status(dns_server_instance):
    status = dns_server_instance.get_health_status()
    assert status["status"] == "RUNNING"
    assert status["port"] == 53535
    assert status["blocklist_count"] == 2
    assert status["allowlist_count"] == 2

def test_blocked_dns_request(dns_server_instance):
    reply = send_udp_dns_query("blocked.test", port=53535)
    assert len(reply.rr) > 0
    resolved_ip = str(reply.rr[0].rdata)
    assert resolved_ip == "0.0.0.0"

def test_allowed_dns_request(dns_server_instance):
    # google.com is in allowlist and resolves via upstream
    reply = send_udp_dns_query("google.com", port=53535)
    assert reply.header.rcode == 0
    assert len(reply.rr) > 0
