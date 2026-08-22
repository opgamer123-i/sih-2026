# DNSGuard AI — Module 1: DNS Filtering Engine

**Group 1 Implementation — AI-Powered DNS Filtering & Threat Intelligence Platform**

The **DNS Filtering Engine** is the core network security layer of **DNSGuard AI**. It acts as an inline DNS proxy that receives incoming domain resolution queries from client devices, normalizes hostnames, evaluates policy rules (Allowlist/Blocklist & wildcard subdomains), checks local TTL caches, forwards clean requests to upstream resolvers (`1.1.1.1` / `8.8.8.8`), and sinkholes blocked threats (`0.0.0.0`) with structured logging.

---

## 1. System Architecture & Resolution Flow

```text
                  CLIENT DEVICE
                       │
                       │ UDP DNS Query (Port 5353)
                       ▼
            ┌─────────────────────┐
            │  app/server.py      │
            │  UDP DNS Server     │
            └──────────┬──────────┘
                       │
             ┌─────────┴─────────┐
             │ app/filter.py     │
             │ Normalize Domain  │
             └─────────┬─────────┘
                       │
       ┌───────────────┴───────────────┐
       ▼                               ▼
1. Check ALLOWLIST             2. Check BLOCKLIST
(Explicit Override)            (Subdomain Matching)
       │                               │
       │ Match                         │ Match
       ▼                               ▼
 [ALLOW REQUEST]                 [BLOCK REQUEST]
 Forward to Upstream            Sinkhole IP 0.0.0.0
       │                               │
       ▼                               │
3. Check CACHE (app/cache.py)          │
 ├── Hit  → Return Cached RR            │
 └── Miss → Upstream DNS (1.1.1.1)     │
       │                               │
       └───────────────┬───────────────┘
                       │
                       ▼
             Return DNS Response
                       │
                       ▼
          Log Event (app/logger.py)
```

---

## 2. Directory Structure

```text
dns-filter-engine/
├── app/
│   ├── __init__.py         # Package initialization
│   ├── config.py           # Central config loader (YAML + Env variables)
│   ├── models.py           # Data structures (DNSQueryData, FilterDecision, ServerStats)
│   ├── logger.py           # Structured event logging module
│   ├── filter.py           # Domain normalizer & allowlist/blocklist evaluator
│   ├── cache.py            # Thread-safe in-memory DNS cache with TTL expiration
│   ├── resolver.py         # Upstream DNS forwarder (1.1.1.1 / 8.8.8.8) with error handling
│   └── server.py           # Async UDP DNS server & CLI dashboard banner
├── data/
│   ├── blocklist.txt       # Local blocklist domains (supports wildcard subdomains)
│   └── allowlist.txt       # Local allowlist domains (explicit priority override)
├── config/
│   └── config.yaml         # Configurable parameters (host, port, upstreams, TTL)
├── tests/
│   ├── test_filter.py      # Unit tests for domain normalization & allow/block priority
│   ├── test_cache.py       # Unit tests for cache store, hit, miss & expiry
│   ├── test_resolver.py    # Unit tests for upstream forwarding & timeout handling
│   └── test_server.py      # Integration tests for UDP DNS server & block responses
├── requirements.txt        # Python dependency manifest (dnslib, pyyaml, pytest)
├── README.md               # Architecture, setup, testing & integration guide
└── .gitignore
```

---

## 3. Requirements & Prerequisites

* **Python**: Version 3.11 or higher
* **Libraries**: `dnslib` (DNS parsing), `pyyaml` (configuration), `pytest` (testing)

---

## 4. Installation & Setup

1. **Clone or navigate to project directory**:
   ```bash
   cd "SIH 2026"
   ```

2. **Install dependencies**:
   ```bash
   python -m pip install -r requirements.txt
   ```

---

## 5. Configuration (`config/config.yaml`)

Configuration values can be adjusted in `config/config.yaml` or overridden via environment variables:

```yaml
server:
  host: "127.0.0.1"
  port: 5353              # Non-privileged port for testing

upstream:
  resolvers:
    - "1.1.1.1"
    - "8.8.8.8"
  timeout: 1.5

cache:
  enabled: true
  default_ttl: 300
  max_entries: 1000

filter:
  policy: "ALLOWLIST_FIRST"
  block_response_ip: "0.0.0.0"
  blocklist_path: "data/blocklist.txt"
  allowlist_path: "data/allowlist.txt"

logging:
  level: "INFO"
```

### Environment Variable Overrides:
* `HOST=127.0.0.1`
* `PORT=5353`
* `UPSTREAM_DNS=1.1.1.1,8.8.8.8`
* `CACHE_TTL=300`
* `LOG_LEVEL=INFO`

---

## 6. How to Start the DNS Server

Run the server module directly from the command line:

```bash
python -m app.server
```

You will see the CLI banner:

```text
================================================
        DNSGuard AI DNS Filter Engine
================================================
Status:          RUNNING
Host:            127.0.0.1
Port:            5353
Upstream DNS:    1.1.1.1, 8.8.8.8
Blocklist:       ENABLED (7 entries)
Allowlist:       ENABLED (9 entries)
Cache:           ENABLED (300s TTL)
================================================
Waiting for DNS requests...
```

---

## 7. How to Test the Engine

### Option A: Automated Pytest Suite
Run all unit and integration tests:

```bash
pytest -v tests/
```

### Option B: Local DNS Client Queries (`nslookup` / `dig`)
In a separate terminal, test resolving allowed vs blocked domains:

```bash
# Test Blocked Domain (Returns 0.0.0.0)
nslookup -port=5353 blocked.test 127.0.0.1

# Test Subdomain Blocking (Returns 0.0.0.0)
nslookup -port=5353 sub.blocked.test 127.0.0.1

# Test Allowed Domain (Returns Upstream Real IP)
nslookup -port=5353 google.com 127.0.0.1
```

Or using `dig`:

```bash
dig @127.0.0.1 -p 5353 blocked.test A
dig @127.0.0.1 -p 5353 google.com A
```

---

## 8. Managing Blocklists and Allowlists

### Adding Blocklist Domains (`data/blocklist.txt`)
Add target domains (one per line). Any request for this domain or its subdomains (`sub.example.test`) will be blocked:
```text
blocked.test
malicious-site.test
phishing-portal.test
```

### Adding Allowlist Domains (`data/allowlist.txt`)
Add trusted domains (one per line). Allowlisted domains bypass blocklist checks:
```text
allowed.test
safe-override.blocked.test
google.com
```

---

## 9. Integration Interfaces for Other Team Modules

### Group 2 (Threat Intelligence & AI/ML Integration)
Group 2 can hook their Threat Intel feed database or scikit-learn classifier into `app/filter.py`:

```python
from app.filter import DomainFilter

filter_engine = DomainFilter()
decision = filter_engine.check_domain("unknown-domain.xyz")

# Returns FilterDecision dataclass:
# decision.decision -> 'ALLOW' or 'BLOCK'
# decision.reason   -> 'ALLOWLIST', 'BLOCKLIST', 'THREAT_INTEL', 'ML_CLASSIFIER'
# decision.risk_score -> float (0.0 to 1.0)
```

### Group 3 (Dashboard & API Monitoring Integration)
Group 3 can query server telemetry and health statistics via `DNSServer.get_health_status()`:

```python
from app.server import server

health_data = server.get_health_status()
# Returns dict: { "status": "RUNNING", "uptime_seconds": 120.5, "total_queries": 45, "allowed_count": 40, "blocked_count": 5, ... }
```

---

## 10. Security Considerations

* **Non-privileged Port**: Defaults to `5353` to allow local execution without requiring root/administrator privileges.
* **Controlled Lab Execution**: No automatic modification of system DNS settings or unauthorized packet interception.
* **Safe Test Domains**: Test cases strictly use standard test TLDs (`.test`) and trusted benign domains.
* **Resource Bounds**: Cache size is capped at `1000` entries to prevent memory exhaustion attacks.

---

## 11. Acceptance Criteria Checklist

- [x] DNS server starts successfully on `127.0.0.1:5353`
- [x] Receives and parses A / AAAA DNS queries
- [x] Domain normalization (`Example.COM.` -> `example.com`)
- [x] Allowlist priority enforcement
- [x] Blocklist and wildcard subdomain blocking (`sub.blocked.test`)
- [x] Legitimate queries reach upstream resolvers (`1.1.1.1` / `8.8.8.8`)
- [x] Valid DNS responses returned to client
- [x] In-memory DNS caching with TTL expiration
- [x] Upstream DNS failure handling (`SERVFAIL` without crashing)
- [x] Structured request logging
- [x] Telemetry health statistics for Group 3 API
- [x] Pytest automated test suite passing 100%
- [x] Clean architecture ready for Group 2 Threat Intel integration
