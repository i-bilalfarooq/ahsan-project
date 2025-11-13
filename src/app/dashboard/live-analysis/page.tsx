'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ShieldAlert, FileText, CheckCircle, Clock } from 'lucide-react';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { NetworkPacket } from '@/lib/types';
import { analyzeNetworkTraffic } from '@/ai/flows/analyze-network-traffic';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function LiveAnalysisPage() {
  const [packets, setPackets] = useState<NetworkPacket[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const { toast } = useToast();
  const packetContainerRef = useRef<HTMLDivElement>(null);
  const [isLogPresent, setIsLogPresent] = useState<boolean | null>(null);
  const packetIdCounter = useRef(0);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(async () => {
        try {
            const response = await fetch('/api/get-live-traffic');
            if (response.status === 404) {
                setIsLogPresent(false);
                return;
            }
            if (!response.ok) {
                throw new Error('Failed to fetch live traffic');
            }
            setIsLogPresent(true);
            
            const { packets: newPacketsData } = await response.json();

            if (newPacketsData.length > 0) {
                console.log("New packets from API:", newPacketsData);
                const formattedPackets: NetworkPacket[] = newPacketsData.map((p: any) => ({
                    id: `${p.timestamp}-${p.src_ip}-${p.dest_ip}-${Math.random()}`,
                    timestamp: new Date(p.timestamp * 1000).toISOString(),
                    src_ip: p.src_ip,
                    dest_ip: p.dest_ip,
                    protocol: p.protocol,
                    length: p.length,
                    type: p.type,
                    isMalicious: p.isMalicious,
                }));

                setPackets(prev => {
                    const combined = [...formattedPackets, ...prev];
                    // Keep the list from growing indefinitely
                    if (combined.length > 100) {
                        return combined.slice(0, 100);
                    }
                    return combined;
                });
            }

        } catch (error) {
            console.error(error);
            toast({
              title: 'Error',
              description: 'Could not load live traffic data.',
              variant: 'destructive',
            });
        }
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [isPaused, toast]);


  useEffect(() => {
    const latestPacket = packets[0];
    if (latestPacket?.isMalicious) {
      handleAnomaly(latestPacket);
    }
    // Auto-scroll to the top of the list for new packets
    if (packetContainerRef.current) {
      packetContainerRef.current.scrollTop = 0;
    }
  }, [packets]);

  const handleAnomaly = async (packet: NetworkPacket) => {
    setIsAnalyzing(true);
    setAnalysisResult(null);

    toast({
      title: 'Anomaly Detected!',
      description: `Potential ${packet.type} from ${packet.src_ip}.`,
      variant: 'destructive',
    });

    const networkData = `Packet Details: ${JSON.stringify(packet, null, 2)}`;
    const anomalyDetails = `Type: ${packet.type}, Source: ${packet.src_ip}, Destination: ${packet.dest_ip}, Protocol: ${packet.protocol}`;

    try {
      const result = await analyzeNetworkTraffic({ networkData, anomalyDetails });
      setAnalysisResult(result.explanation);
    } catch (error) {
      console.error('Analysis failed:', error);
      setAnalysisResult('Failed to get analysis from AI.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const PacketIcon = ({ packet }: { packet: NetworkPacket }) => {
    const iconClass = 'w-5 h-5 mr-3 flex-shrink-0';
    if (packet.isMalicious) {
      return <ShieldAlert className={cn(iconClass, 'text-destructive')} />;
    }
    return <Shield className={cn(iconClass, 'text-green-500')} />;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Network Analysis"
        description="Monitoring incoming network traffic in real-time for malicious activity."
      />
      <div className="flex justify-end">
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md"
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Incoming Traffic Stream</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              ref={packetContainerRef}
              className="h-[500px] overflow-y-auto space-y-2 rounded-md border bg-muted/50 p-2"
            >
              {isLogPresent === false && (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <p className="text-lg">Log file not found.</p>
                    <p>Please run the following command in your terminal:</p>
                    <code className="bg-gray-800 text-white p-2 rounded-md my-2">sudo python3 scripts/capture_traffic.py</code>
                </div>
              )}
              {isLogPresent === true && packets.length === 0 && (
                 <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>Waiting for network traffic...</p>
                </div>
              )}
              {isLogPresent === true && packets.length > 0 && (
                <AnimatePresence initial={false}>
                    {packets.map((packet) => (
                    <motion.div
                        key={packet.id}
                        layout
                        initial={{ opacity: 0, y: -20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.5 }}
                        className={`flex items-center p-3 rounded-md text-sm ${
                        packet.isMalicious
                            ? 'bg-destructive/10 border border-destructive/20'
                            : 'bg-background'
                        }`}
                    >
                        <PacketIcon packet={packet} />
                        <div className="flex-grow grid grid-cols-2 md:grid-cols-4 gap-2">
                        <span className="truncate" title={new Date(packet.timestamp).toLocaleString()}>
                            <Clock className="inline w-3 h-3 mr-1" />
                            {new Date(packet.timestamp).toLocaleTimeString()}
                        </span>
                        <span className="truncate" title={`SRC: ${packet.src_ip}`}>
                            SRC: {packet.src_ip}
                        </span>
                        <span className="truncate" title={`DST: ${packet.dest_ip}`}>
                            DST: {packet.dest_ip}
                        </span>
                        <span className="truncate">
                            {packet.protocol} / {packet.length} bytes
                        </span>
                        </div>
                        {packet.isMalicious && (
                        <Badge variant="destructive" className="ml-4">
                            {packet.type}
                        </Badge>
                        )}
                    </motion.div>
                    ))}
                </AnimatePresence>
              )}
              {isLogPresent === null && (
                 <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>Connecting to live traffic...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>AI Anomaly Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[500px] space-y-4 rounded-md border bg-muted/50 p-4">
              {isAnalyzing && (
                <div className="space-y-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              )}
              {analysisResult && !isAnalyzing && (
                <div className="space-y-2">
                  <h3 className="font-semibold text-primary flex items-center">
                    <FileText className="w-4 h-4 mr-2" /> Explanation
                  </h3>
                  <p className="text-sm">{analysisResult}</p>
                </div>
              )}
              {!isAnalyzing && !analysisResult && (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <CheckCircle className="w-16 h-16 text-green-500/50 mb-4" />
                  <p>No anomalies detected currently.</p>
                  <p className="text-xs">Waiting for data...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
