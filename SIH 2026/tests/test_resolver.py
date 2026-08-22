import pytest
from dnslib import DNSRecord, QTYPE, RR, A
from app.resolver import UpstreamResolver

def test_ttl_extraction():
    resolver = UpstreamResolver()
    reply = DNSRecord.question("example.com")
    reply.add_answer(RR(rname="example.com", rtype=QTYPE.A, rdata=A("93.184.216.34"), ttl=120))
    raw_data = reply.pack()

    extracted_ttl = resolver.extract_ttl_from_response(raw_data)
    assert extracted_ttl == 120

def test_resolver_fallback_handling():
    # Test with non-existent resolver IP to trigger timeout handling
    resolver = UpstreamResolver(resolvers=["192.0.2.254"], timeout=0.2)
    record = DNSRecord.question("example.com")
    resp_bytes, upstream_used = resolver.resolve(record.pack())

    assert resp_bytes is None
    assert upstream_used == "FAILED"
