import pytest
from app.filter import DomainFilter, normalize_domain

def test_domain_normalization():
    assert normalize_domain("Example.COM.") == "example.com"
    assert normalize_domain("  SUB.Domain.Org ") == "sub.domain.org"
    assert normalize_domain("test.net.") == "test.net"
    assert normalize_domain("") == ""

def test_filtering_logic(tmp_path):
    blocklist_file = tmp_path / "blocklist.txt"
    allowlist_file = tmp_path / "allowlist.txt"

    blocklist_file.write_text("blocked.test\nphishing-example.test\n")
    allowlist_file.write_text("allowed.test\nsafe-example.test\noverride.blocked.test\n")

    filter_engine = DomainFilter(blocklist_path=blocklist_file, allowlist_path=allowlist_file)

    # 1. Test Blocked Domain
    res_blocked = filter_engine.evaluate("blocked.test")
    assert res_blocked.decision == "BLOCK"
    assert res_blocked.reason == "BLOCKLIST"

    # 2. Test Subdomain of Blocked Domain
    res_sub_blocked = filter_engine.evaluate("login.blocked.test")
    assert res_sub_blocked.decision == "BLOCK"
    assert res_sub_blocked.reason == "BLOCKLIST"

    # 3. Test Unrelated Domain Not Incorrectly Blocked
    res_unrelated = filter_engine.evaluate("notblocked.test")
    assert res_unrelated.decision == "ALLOW"
    assert res_unrelated.reason == "NOT_BLOCKED"

    # 4. Test Allowed Domain
    res_allowed = filter_engine.evaluate("allowed.test")
    assert res_allowed.decision == "ALLOW"
    assert res_allowed.reason == "ALLOWLIST"

    # 5. Test Allowlist Priority Override (Domain in Allowlist overrides parent in Blocklist)
    res_override = filter_engine.evaluate("override.blocked.test")
    assert res_override.decision == "ALLOW"
    assert res_override.reason == "ALLOWLIST"
