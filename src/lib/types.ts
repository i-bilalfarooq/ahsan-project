
export type Alert = {
  id: string;
  severity: 'Low' | 'Medium' | 'High';
  timestamp: string;
  type: string;
  sourceIP: string;
  destIP?: string;
  protocol: string;
  status: 'Unresolved' | 'Investigating' | 'Resolved';
};

export type NetworkPacket = {
  id: number;
  timestamp: string;
  src_ip: string;
  dest_ip: string;
  protocol: string;
  length: number;
  isMalicious: boolean;
  type: string;
};

export type KeyMetrics = {
  totalTraffic: string;
  anomaliesDetected: number;
  alertsTriggered: number;
  modelsActive: number;
};

    