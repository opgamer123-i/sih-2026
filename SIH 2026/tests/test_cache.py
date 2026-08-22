import time
import pytest
from app.cache import DNSCache

def test_cache_store_and_get():
    cache = DNSCache(default_ttl=10, max_entries=5)
    domain = "example.com"
    qtype = "A"
    data = b"\x00\x01mock_dns_payload"

    # Cache Miss
    assert cache.get(domain, qtype) is None

    # Store in Cache
    cache.set(domain, qtype, data, ttl=5)

    # Cache Hit
    cached_data = cache.get(domain, qtype)
    assert cached_data == data

def test_cache_expiration():
    cache = DNSCache(default_ttl=1, max_entries=5)
    domain = "temp.com"
    qtype = "A"
    data = b"temp_data"

    cache.set(domain, qtype, data, ttl=1)
    assert cache.get(domain, qtype) == data

    # Wait for TTL expiration
    time.sleep(1.1)

    # Should be expired and evicted
    assert cache.get(domain, qtype) is None

def test_cache_eviction_max_entries():
    cache = DNSCache(default_ttl=10, max_entries=2)
    cache.set("d1.com", "A", b"p1")
    cache.set("d2.com", "A", b"p2")

    assert cache.size() == 2

    # Adding 3rd item triggers eviction of oldest
    cache.set("d3.com", "A", b"p3")
    assert cache.size() == 2
    assert cache.get("d3.com", "A") == b"p3"
