import time
import threading
from app.config import config
from app.models import CacheEntry

class DNSCache:
    def __init__(self, default_ttl: int = None, max_entries: int = None):
        self.default_ttl = default_ttl if default_ttl is not None else config.cache_default_ttl
        self.max_entries = max_entries if max_entries is not None else config.cache_max_entries
        self.cache: dict[str, CacheEntry] = {}
        self.lock = threading.Lock()

    def _make_key(self, domain: str, query_type: str) -> str:
        return f"{domain.strip().lower()}:{query_type.upper()}"

    def get(self, domain: str, query_type: str) -> bytes | None:
        """Retrieves cached DNS response if valid and unexpired."""
        if not config.cache_enabled:
            return None

        key = self._make_key(domain, query_type)
        now = time.time()

        with self.lock:
            entry = self.cache.get(key)
            if entry:
                if now < entry.expires_at:
                    return entry.response_bytes
                else:
                    # Expired -> Evict
                    del self.cache[key]
        return None

    def set(self, domain: str, query_type: str, response_bytes: bytes, ttl: int = None):
        """Caches a legitimate DNS response for the specified TTL duration."""
        if not config.cache_enabled:
            return

        effective_ttl = ttl if (ttl is not None and ttl > 0) else self.default_ttl
        key = self._make_key(domain, query_type)
        expires_at = time.time() + effective_ttl

        with self.lock:
            # Enforce max entries bound
            if len(self.cache) >= self.max_entries and key not in self.cache:
                self._evict_oldest()

            self.cache[key] = CacheEntry(
                domain=domain.strip().lower(),
                query_type=query_type.upper(),
                response_bytes=response_bytes,
                expires_at=expires_at
            )

    def _evict_oldest(self):
        """Evicts the entry closest to expiration or already expired."""
        if not self.cache:
            return
        oldest_key = min(self.cache.keys(), key=lambda k: self.cache[k].expires_at)
        del self.cache[oldest_key]

    def cleanup_expired(self) -> int:
        """Removes all expired entries from cache. Returns count of purged items."""
        now = time.time()
        purged = 0
        with self.lock:
            keys_to_del = [k for k, v in self.cache.items() if now >= v.expires_at]
            for k in keys_to_del:
                del self.cache[k]
                purged += 1
        return purged

    def clear(self):
        """Clears all entries from the cache."""
        with self.lock:
            self.cache.clear()

    def size(self) -> int:
        with self.lock:
            return len(self.cache)

dns_cache = DNSCache()
