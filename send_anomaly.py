import socket
import json
import time
import os

def log_anomaly(dest_port):
    log_entry = {
        "timestamp": time.time(),
        "src_ip": "127.0.0.1",
        "dest_ip": "127.0.0.1",
        "protocol": "TCP",
        "length": 60,
        "type": "Unusual Port Activity",
        "isMalicious": True,
        "dest_port": dest_port
    }
    log_file_path = "logs/live_traffic.json"
    # Ensure the logs directory exists
    os.makedirs(os.path.dirname(log_file_path), exist_ok=True)
    with open(log_file_path, "a") as f:
        f.write(json.dumps(log_entry) + "\n")
    print(f"Logged anomaly for port {dest_port}")

def send_test_packet(host, port):
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(1)
        s.connect((host, port))
        print(f"Successfully connected to {host}:{port}")
        s.close()
    except socket.error as e:
        print(f"Could not connect to {host}:{port}: {e}")

# Log anomalies for unusual ports
log_anomaly(21) # FTP
log_anomaly(23) # Telnet
log_anomaly(445) # SMB