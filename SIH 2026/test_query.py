import time
from dnslib import DNSRecord, QTYPE
import socket

def query_dns(domain: str, port: int = 5354):
    print(f" Querying: {domain:<28}", end="", flush=True)
    req = DNSRecord.question(domain)
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.settimeout(2.0)
    
    try:
        sock.sendto(req.pack(), ("127.0.0.1", port))
        data, _ = sock.recvfrom(4096)
        resp = DNSRecord.parse(data)
        if resp.rr:
            ip = str(resp.rr[0].rdata)
            if ip == "0.0.0.0":
                print(" -> \033[91m[BLOCKED]\033[0m (Sinkhole: 0.0.0.0)")
            else:
                print(f" -> \033[92m[ALLOWED]\033[0m (Resolved IP: {ip})")
        else:
            print(" -> [NO ANSWER]")
    except Exception as e:
        print(f" -> [ERROR] {e}")
    finally:
        sock.close()

if __name__ == "__main__":
    print("=" * 60)
    print("  Module 1: DNS Filtering Engine Local Query Test")
    print("  Server Target: 127.0.0.1:5354")
    print("=" * 60)

    # 1. Allowed domain
    query_dns("google.com")
    
    # 2. Blocked domain
    query_dns("blocked.test")
    
    # 3. Subdomain of blocked domain
    query_dns("sub.blocked.test")
    
    # 4. Allowed test domain
    query_dns("allowed.test")

    # 5. Cache hit query
    print("\n--- Testing Cache Hit ---")
    query_dns("google.com")

    print("=" * 60)
