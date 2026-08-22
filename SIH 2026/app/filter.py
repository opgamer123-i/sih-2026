from pathlib import Path
from app.config import config
from app.models import FilterDecision

def normalize_domain(domain: str) -> str:
    """
    Normalizes domain names:
    - Converts uppercase to lowercase (Example.COM -> example.com)
    - Strips whitespace and trailing dot
    """
    if not domain:
        return ""
    d = domain.strip().lower()
    if d.endswith("."):
        d = d[:-1]
    return d

import urllib.request
import urllib.parse
import json

def query_custom_decision(domain: str, client_ip: str) -> str:
    """Queries the Node.js backend to check if the user has custom block/allow rules."""
    try:
        query_params = urllib.parse.urlencode({
            'domain': domain,
            'client_ip': client_ip
        })
        url = f"http://localhost:5000/api/dns/decision?{query_params}"
        req = urllib.request.Request(url, method='GET')
        with urllib.request.urlopen(req, timeout=0.1) as response:  # Short timeout to avoid blocking DNS server
            data = json.loads(response.read().decode('utf-8'))
            return data.get('decision', 'DEFAULT')
    except Exception:
        # Fall back to default local check if backend is unreachable
        return 'DEFAULT'

class DomainFilter:
    def __init__(self, blocklist_path: Path | str = None, allowlist_path: Path | str = None):
        self.blocklist_path = Path(blocklist_path) if blocklist_path else config.blocklist_path
        self.allowlist_path = Path(allowlist_path) if allowlist_path else config.allowlist_path
        self.blocklist: set[str] = set()
        self.allowlist: set[str] = set()
        self.reload_lists()

    def reload_lists(self):
        """Loads and parses blocklist and allowlist text files."""
        self.blocklist = self._load_file(self.blocklist_path)
        self.allowlist = self._load_file(self.allowlist_path)

    def _load_file(self, path: Path) -> set[str]:
        domains = set()
        if not path.exists():
            return domains

        try:
            with open(path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith("#"):
                        norm = normalize_domain(line)
                        if norm:
                            domains.add(norm)
        except Exception as e:
            print(f"[Filter Warning] Failed to load list from {path}: {e}")

        return domains

    def is_match_or_subdomain(self, domain: str, target_set: set[str]) -> bool:
        """
        Checks if domain or any of its parent domain hierarchies match a set.
        Example: 'sub.blocked.test' checks 'sub.blocked.test' and 'blocked.test'.
        Does NOT match 'notblocked.test' against 'blocked.test'.
        """
        norm_domain = normalize_domain(domain)
        if not norm_domain:
            return False

        if norm_domain in target_set:
            return True

        parts = norm_domain.split(".")
        # Check all parent domain suffixes
        for i in range(1, len(parts)):
            parent = ".".join(parts[i:])
            if parent in target_set:
                return True

        return False

    def evaluate(self, domain: str, client_ip: str = "127.0.0.1") -> FilterDecision:
        """
        Evaluates domain against allowlist and blocklist according to configured policy.
        Clean integration interface for Group 2 Threat Intel / ML modules.
        """
        norm_domain = normalize_domain(domain)

        # 0. Check Backend Custom User Decision
        custom_decision = query_custom_decision(norm_domain, client_ip)
        if custom_decision == "BLOCK":
            return FilterDecision(
                decision="BLOCK",
                reason="CUSTOM_RULE",
                risk_score=1.0,
                threat_type="Custom Block Rule",
                source="User Settings"
            )
        elif custom_decision == "ALLOW":
            return FilterDecision(
                decision="ALLOW",
                reason="CUSTOM_RULE",
                risk_score=0.0,
                threat_type="Clean",
                source="User Settings"
            )

        # 1. Allowlist Priority Check
        if self.is_match_or_subdomain(norm_domain, self.allowlist):
            return FilterDecision(
                decision="ALLOW",
                reason="ALLOWLIST",
                risk_score=0.0,
                threat_type="Clean",
                source="Local Allowlist"
            )

        # 2. Blocklist Check
        if self.is_match_or_subdomain(norm_domain, self.blocklist):
            return FilterDecision(
                decision="BLOCK",
                reason="BLOCKLIST",
                risk_score=1.0,
                threat_type="Blocklisted Domain",
                source="Local Blocklist"
            )

        # 3. Default Allowed
        return FilterDecision(
            decision="ALLOW",
            reason="NOT_BLOCKED",
            risk_score=0.0,
            threat_type="Clean",
            source="Default Engine Policy"
        )

    def check_domain(self, domain: str) -> FilterDecision:
        """Exposed API method for external module integration (Group 2 / Group 3)."""
        return self.evaluate(domain)
