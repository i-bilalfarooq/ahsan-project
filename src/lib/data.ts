
import type { KeyMetrics, NetworkPacket, Alert } from '@/lib/types';
import type { ChartConfig } from "@/components/ui/chart"

// Function to generate a more realistic and variable set of key metrics
export const generateKeyMetrics = (): KeyMetrics => {
  // Simulate occasional spikes in traffic and anomalies
  const isSpike = Math.random() < 0.15;
  const trafficMultiplier = isSpike ? Math.random() * 3 + 2 : Math.random() + 0.5;
  const anomalyMultiplier = isSpike ? Math.random() * 5 + 3 : Math.random() * 1.5;

  return {
    totalTraffic: `${(trafficMultiplier * 1.5).toFixed(1)} TB`,
    anomaliesDetected: Math.floor((Math.random() * 50 + 20) * anomalyMultiplier),
    alertsTriggered: Math.floor((Math.random() * 15 + 5) * anomalyMultiplier),
    modelsActive: 3,
  };
};

// Function to generate more dynamic traffic data for the chart
export const generateTrafficData = () => {
  const data = [];
  const hours = 24;
  const now = new Date();
  now.setHours(now.getHours() - hours, 0, 0, 0);

  for (let i = 0; i <= hours; i += 2) {
    // Introduce a sinusoidal wave for daily traffic patterns (low at night, high during day)
    const timeFactor = Math.sin((i / hours) * Math.PI * 2 - Math.PI / 2) + 1;
    const baseTraffic = 100 + timeFactor * 400;
    const noise = Math.random() * 150;
    const totalTraffic = baseTraffic + noise;

    // Anomalies are more likely during high traffic periods
    const anomalyChance = (timeFactor > 1.5 ? 0.2 : 0.05) + Math.random() * 0.1;
    const anomalies = Math.max(
      0,
      Math.floor(totalTraffic * anomalyChance * (Math.random() * 0.5 + 0.5))
    );
    
    const time = new Date(now.getTime() + i * 60 * 60 * 1000);
    const timeString = time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

    data.push({
      time: timeString,
      total: Math.floor(totalTraffic),
      anomalies: anomalies,
    });
  }
  return data;
};


export const trafficChartConfig = {
  total: {
    label: "Total Traffic",
    color: "hsl(var(--chart-1))",
  },
  anomalies: {
    label: "Anomalies",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export const anomalyData = [
  { name: 'DDoS Attack', value: 45, fill: 'hsl(var(--chart-1))' },
  { name: 'Port Scanning', value: 32, fill: 'hsl(var(--chart-2))' },
  { name: 'Malware', value: 18, fill: 'hsl(var(--chart-4))' },
  { name: 'SQL Injection', value: 25, fill: 'hsl(var(--chart-5))' },
  { name: 'Brute Force', value: 8, fill: 'hsl(var(--muted-foreground))' },
];

export const anomalyChartConfig = {
  value: {
    label: "Count",
  },
  "DDoS Attack": {
    label: "DDoS Attack",
    color: "hsl(var(--chart-1))",
  },
  "Port Scanning": {
    label: "Port Scanning",
    color: "hsl(var(--chart-2))",
  },
  Malware: {
    label: "Malware",
    color: "hsl(var(--chart-4))",
  },
  "SQL Injection": {
    label: "SQL Injection",
    color: "hsl(var(--chart-5))",
  },
  "Brute Force": {
    label: "Brute Force",
    color: "hsl(var(--muted-foreground))",
  },
} satisfies ChartConfig

const rawAlerts: Omit<Alert, 'id'>[] = [
    { severity: 'High', timestamp: '2023-10-27 18:05:12', type: 'DDoS Attack', sourceIP: '198.51.100.12', destIP: '203.0.113.5', protocol: 'UDP', status: 'Unresolved' },
    { severity: 'Medium', timestamp: '2023-10-27 18:02:45', type: 'Port Scanning', sourceIP: '203.0.113.201', destIP: '203.0.113.0/24', protocol: 'TCP', status: 'Unresolved' },
    { severity: 'High', timestamp: '2023-10-27 17:55:30', type: 'Malware', sourceIP: '192.0.2.88', destIP: '203.0.113.15', protocol: 'HTTP', status: 'Resolved' },
    { severity: 'Low', timestamp: '2023-10-27 17:40:11', type: 'Brute Force', sourceIP: '192.0.2.5', destIP: '203.0.113.22', protocol: 'SSH', status: 'Investigating' },
    { severity: 'Medium', timestamp: '2023-10-27 17:35:56', type: 'SQL Injection', sourceIP: '198.51.100.54', destIP: '203.0.113.8', protocol: 'HTTP', status: 'Resolved' },
    { severity: 'High', timestamp: '2023-10-27 16:15:00', type: 'DDoS Attack', sourceIP: '198.51.100.13', destIP: '203.0.113.5', protocol: 'UDP', status: 'Resolved' },
    { severity: 'Low', timestamp: '2023-10-27 16:10:23', type: 'Port Scanning', sourceIP: '192.0.2.110', destIP: '203.0.113.0/24', protocol: 'TCP', status: 'Resolved' },
    { severity: 'Medium', timestamp: '2023-10-27 15:45:10', type: 'Malware', sourceIP: '203.0.113.99', destIP: '203.0.113.16', protocol: 'FTP', status: 'Unresolved' },
    { severity: 'High', timestamp: '2023-10-27 15:30:05', type: 'SQL Injection', sourceIP: '198.51.100.55', destIP: '203.0.113.8', protocol: 'HTTP', status: 'Unresolved' },
    { severity: 'Low', timestamp: '2023-10-27 14:20:40', type: 'Brute Force', sourceIP: '192.0.2.6', destIP: '203.0.113.22', protocol: 'SSH', status: 'Resolved' },
    { severity: 'Medium', timestamp: '2023-10-27 13:55:00', type: 'Port Scanning', sourceIP: '203.0.113.202', destIP: '203.0.113.0/24', protocol: 'TCP', status: 'Investigating' },
    { severity: 'High', timestamp: '2023-10-27 12:00:00', type: 'DDoS Attack', sourceIP: '198.51.100.14', destIP: '203.0.113.5', protocol: 'ICMP', status: 'Unresolved' },
  ];
  
export const allAlerts: Omit<Alert, 'id'>[] = [...rawAlerts];


const generateRandomIP = () => `192.168.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;

export const generateNetworkPacket = (id: number): NetworkPacket => {
  const isMalicious = Math.random() < 0.1; // 10% chance of being malicious
  return {
    id,
    timestamp: new Date().toISOString(),
    src_ip: generateRandomIP(),
    dest_ip: generateRandomIP(),
    protocol: ['TCP', 'UDP', 'ICMP'][Math.floor(Math.random() * 3)],
    length: Math.floor(Math.random() * 1500) + 40,
    isMalicious,
    type: isMalicious ? ['DDoS', 'Port Scan', 'Malware'][Math.floor(Math.random() * 3)] : 'Normal',
  };
};

    
