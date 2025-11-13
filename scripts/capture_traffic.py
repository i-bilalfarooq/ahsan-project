# scripts/capture_traffic.py
import os
import json
import time
from scapy.all import sniff
from scapy.layers.inet import IP

# --- Configuration ---
LOG_DIR = 'logs'
JSON_LOG_FILE = os.path.join(LOG_DIR, 'live_traffic.json')
PACKET_COUNT_LIMIT = 5000  # Rotate log file after this many packets
# -------------------

def create_log_dir():
    """Create the log directory if it doesn't exist."""
    if not os.path.exists(LOG_DIR):
        os.makedirs(LOG_DIR)

class PacketCounter:
    def __init__(self, limit):
        self.count = 0
        self.limit = limit

    def increment(self):
        self.count += 1

    def is_limit_reached(self):
        return self.count >= self.limit

    def reset(self):
        self.count = 0

# Initialize the packet counter
counter = PacketCounter(PACKET_COUNT_LIMIT)

def process_packet(packet):
    """This function is called for each captured packet."""
    if IP in packet:
        # Use packet reception time for the timestamp
        timestamp = packet.time
        src_ip = packet[IP].src
        dest_ip = packet[IP].dst
        protocol = packet[IP].proto
        length = len(packet)

        # Map protocol numbers to names
        proto_map = {1: 'ICMP', 6: 'TCP', 17: 'UDP'}
        protocol_name = proto_map.get(protocol, 'Other')

        packet_data = {
            'timestamp': float(timestamp),
            'src_ip': src_ip,
            'dest_ip': dest_ip,
            'protocol': protocol_name,
            'length': length,
            # In a real scenario, a model would predict these fields.
            'type': 'Normal',
            'isMalicious': False
        }

        print(f"Logged: {src_ip} -> {dest_ip} ({protocol_name})")

        # Append the packet data as a JSON line to the log file
        try:
            with open(JSON_LOG_FILE, 'a') as f:
                f.write(json.dumps(packet_data) + '\n')
            
            counter.increment()

            if counter.is_limit_reached():
                print(f"\n[INFO] Reached packet limit of {PACKET_COUNT_LIMIT}. Rotating log file...\n")
                # Rename with timestamp to avoid overwriting
                os.rename(JSON_LOG_FILE, f"{JSON_LOG_FILE}.{int(time.time())}.old")
                counter.reset()

        except IOError as e:
            print(f"[ERROR] Could not write to log file: {e}")

def main():
    create_log_dir()
    print("[INFO] Starting network traffic capture...")
    print(f"[INFO] Packets will be saved as JSON to: {JSON_LOG_FILE}")
    print("[INFO] Press Ctrl+C to stop.")

    try:
        sniff(prn=process_packet, store=0)

    except PermissionError:
        print("\n[ERROR] Permission denied. You need to run this script with root/administrator privileges.")
        print("Try running with 'sudo python3 scripts/capture_traffic.py'")
    except Exception as e:
        print(f"\n[ERROR] An unexpected error occurred: {e}")
    finally:
        print("\n[INFO] Stopped traffic capture.")

if __name__ == "__main__":
    main()
