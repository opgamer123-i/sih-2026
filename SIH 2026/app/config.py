import os
import yaml
from pathlib import Path

DEFAULT_CONFIG_PATH = Path(__file__).parent.parent / "config" / "config.yaml"

class Config:
    def __init__(self, config_path: Path | str = DEFAULT_CONFIG_PATH):
        self.config_path = Path(config_path)
        self.data = self._load_config()

    def _load_config(self) -> dict:
        data = {
            "server": {"host": "127.0.0.1", "port": 5353},
            "upstream": {"resolvers": ["1.1.1.1", "8.8.8.8"], "timeout": 1.5},
            "cache": {"enabled": True, "default_ttl": 300, "max_entries": 1000},
            "filter": {
                "policy": "ALLOWLIST_FIRST",
                "block_response_ip": "0.0.0.0",
                "blocklist_path": "data/blocklist.txt",
                "allowlist_path": "data/allowlist.txt"
            },
            "logging": {"level": "INFO", "log_to_file": False, "log_file": "dns_server.log"}
        }

        if self.config_path.exists():
            try:
                with open(self.config_path, "r", encoding="utf-8") as f:
                    file_data = yaml.safe_load(f)
                    if isinstance(file_data, dict):
                        for section in data:
                            if section in file_data and isinstance(file_data[section], dict):
                                data[section].update(file_data[section])
            except Exception as e:
                print(f"[Config Warning] Failed to parse {self.config_path}: {e}. Using defaults.")

        # Environment variable overrides
        if os.getenv("HOST"):
            data["server"]["host"] = os.getenv("HOST")
        if os.getenv("PORT"):
            try:
                data["server"]["port"] = int(os.getenv("PORT"))
            except ValueError:
                pass
        if os.getenv("UPSTREAM_DNS"):
            data["upstream"]["resolvers"] = [r.strip() for r in os.getenv("UPSTREAM_DNS").split(",")]
        if os.getenv("CACHE_TTL"):
            try:
                data["cache"]["default_ttl"] = int(os.getenv("CACHE_TTL"))
            except ValueError:
                pass
        if os.getenv("LOG_LEVEL"):
            data["logging"]["level"] = os.getenv("LOG_LEVEL").upper()

        return data

    @property
    def host(self) -> str:
        return self.data["server"]["host"]

    @property
    def port(self) -> int:
        return self.data["server"]["port"]

    @property
    def upstream_resolvers(self) -> list[str]:
        return self.data["upstream"]["resolvers"]

    @property
    def upstream_timeout(self) -> float:
        return float(self.data["upstream"]["timeout"])

    @property
    def cache_enabled(self) -> bool:
        return bool(self.data["cache"]["enabled"])

    @property
    def cache_default_ttl(self) -> int:
        return int(self.data["cache"]["default_ttl"])

    @property
    def cache_max_entries(self) -> int:
        return int(self.data["cache"]["max_entries"])

    @property
    def filter_policy(self) -> str:
        return self.data["filter"]["policy"]

    @property
    def block_response_ip(self) -> str:
        return self.data["filter"]["block_response_ip"]

    @property
    def blocklist_path(self) -> Path:
        p = Path(self.data["filter"]["blocklist_path"])
        return p if p.is_absolute() else Path(__file__).parent.parent / p

    @property
    def allowlist_path(self) -> Path:
        p = Path(self.data["filter"]["allowlist_path"])
        return p if p.is_absolute() else Path(__file__).parent.parent / p

    @property
    def log_level(self) -> str:
        return self.data["logging"]["level"]

config = Config()
