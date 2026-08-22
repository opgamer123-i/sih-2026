from dataclasses import dataclass, field
from datetime import datetime
from typing import Any

@dataclass
class DNSQueryData:
    transaction_id: int
    client_ip: str
    domain: str
    query_type: str
    timestamp: str = field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))

@dataclass
class FilterDecision:
    decision: str  # 'ALLOW' or 'BLOCK'
    reason: str    # 'ALLOWLIST', 'BLOCKLIST', 'NOT_BLOCKED', 'THREAT_INTEL', 'ML_CLASSIFIER'
    risk_score: float = 0.0
    threat_type: str = "Clean"
    source: str = "Local Engine"

@dataclass
class CacheEntry:
    domain: str
    query_type: str
    response_bytes: bytes
    expires_at: float

@dataclass
class ServerStats:
    start_time: float = field(default_factory=lambda: datetime.now().timestamp())
    total_queries: int = 0
    allowed_count: int = 0
    blocked_count: int = 0
    cache_hits: int = 0
    cache_misses: int = 0
    upstream_failures: int = 0

    @property
    def uptime_seconds(self) -> float:
        return datetime.now().timestamp() - self.start_time

    def to_dict(self) -> dict[str, Any]:
        return {
            "status": "RUNNING",
            "uptime_seconds": round(self.uptime_seconds, 2),
            "total_queries": self.total_queries,
            "allowed_count": self.allowed_count,
            "blocked_count": self.blocked_count,
            "cache_hits": self.cache_hits,
            "cache_misses": self.cache_misses,
            "upstream_failures": self.upstream_failures,
        }
