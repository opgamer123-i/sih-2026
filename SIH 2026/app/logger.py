import logging
import sys
from pathlib import Path
from app.config import config

def setup_logger() -> logging.Logger:
    logger = logging.getLogger("DNSGuardEngine")
    
    log_level = getattr(logging, config.log_level, logging.INFO)
    logger.setLevel(log_level)

    if logger.handlers:
        return logger

    # Console Handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(log_level)
    formatter = logging.Formatter("[%(asctime)s] %(levelname)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S")
    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)

    # Optional File Handler
    if config.data["logging"].get("log_to_file", False):
        log_file = Path(config.data["logging"].get("log_file", "dns_server.log"))
        file_handler = logging.FileHandler(log_file, encoding="utf-8")
        file_handler.setLevel(log_level)
        file_handler.setFormatter(formatter)
        logger.addHandler(file_handler)

    return logger

dns_logger = setup_logger()

import urllib.request
import json
import threading

def post_event_backend_async(client_ip, domain, query_type, decision, reason, response_time):
    def run():
        try:
            url = "http://localhost:5000/api/dns/event"
            # Normalize decision to backend expected strings
            # ALLOWED, BLOCKED, SUSPICIOUS, WARNING
            mapped_decision = "ALLOWED"
            if decision == "BLOCK":
                mapped_decision = "BLOCKED"
            elif reason == "THREAT_INTEL" or reason == "ML_CLASSIFIER":
                mapped_decision = "SUSPICIOUS"
            elif reason == "WARNING" or reason == "HEURISTIC":
                mapped_decision = "WARNING"

            payload = {
                "client_ip": client_ip,
                "domain": domain,
                "query_type": query_type,
                "decision": mapped_decision,
                "reason": reason,
                "response_time": response_time
            }
            data = json.dumps(payload).encode('utf-8')
            req = urllib.request.Request(
                url,
                data=data,
                headers={'Content-Type': 'application/json'},
                method='POST'
            )
            with urllib.request.urlopen(req, timeout=1.0) as response:
                response.read()
        except Exception:
            pass # Suppress logging post failure to not disturb DNS server

    threading.Thread(target=run, daemon=True).start()

def log_request_event(
    client_ip: str,
    domain: str,
    query_type: str,
    decision: str,
    reason: str,
    cache_status: str = "MISS",
    upstream: str = "N/A",
    response_time: float = 0.0
):
    msg = (
        f"client={client_ip} | domain={domain} | type={query_type} | "
        f"decision={decision} | reason={reason} | cache={cache_status} | upstream={upstream} | latency={response_time:.1f}ms"
    )
    if decision == "BLOCK":
        dns_logger.warning(msg)
    else:
        dns_logger.info(msg)

    # Post event asynchronously to backend database
    post_event_backend_async(client_ip, domain, query_type, decision, reason, response_time)

