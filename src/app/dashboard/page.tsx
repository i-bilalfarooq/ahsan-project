
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Cpu,
  ShieldCheck,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import {
  generateKeyMetrics,
  generateTrafficData,
  trafficChartConfig,
  anomalyData,
  anomalyChartConfig
} from "@/lib/data";
import type { Alert, KeyMetrics } from "@/lib/types";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, Pie, PieChart, XAxis, YAxis } from "recharts";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, limit } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";


const getBadgeVariant = (
  severity: Alert["severity"]
): "destructive" | "secondary" | "default" => {
  switch (severity) {
    case "High":
      return "destructive";
    case "Medium":
      return "secondary";
    case "Low":
    default:
      return "default";
  }
};

const initialMetrics: KeyMetrics = {
    totalTraffic: '0 TB',
    anomaliesDetected: 0,
    alertsTriggered: 0,
    modelsActive: 3,
};

export default function DashboardPage() {
  const [keyMetrics, setKeyMetrics] = useState<KeyMetrics>(initialMetrics);
  const [trafficData, setTrafficData] = useState(generateTrafficData());
  const firestore = useFirestore();

  const recentAlertsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "alerts"), limit(5));
  }, [firestore]);

  const { data: recentAlerts, isLoading: alertsLoading } = useCollection<Alert>(recentAlertsQuery);

  useEffect(() => {
    // Generate initial data on client mount to avoid hydration mismatch
    setKeyMetrics(generateKeyMetrics());
    setTrafficData(generateTrafficData());

    const interval = setInterval(() => {
      setKeyMetrics(generateKeyMetrics());
      setTrafficData(generateTrafficData());
    }, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of network activity and security status."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:scale-105 transition-transform">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Traffic</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keyMetrics.totalTraffic}</div>
            <p className="text-xs text-muted-foreground">in the last 24 hours</p>
          </CardContent>
        </Card>
        <Card className="hover:scale-105 transition-transform">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Anomalies Detected
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {keyMetrics.anomaliesDetected}
            </div>
            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card className="hover:scale-105 transition-transform">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alerts Triggered</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keyMetrics.alertsTriggered}</div>
            <p className="text-xs text-muted-foreground">
              {recentAlerts?.filter(a => a.status === 'Unresolved').length} unresolved
            </p>
          </CardContent>
        </Card>
        <Card className="hover:scale-105 transition-transform">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Models Active</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keyMetrics.modelsActive}</div>
            <p className="text-xs text-muted-foreground">
              Decision Tree, RF, SVM
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
        <Card className="col-span-1 lg:col-span-4">
          <CardHeader>
            <CardTitle>Network Traffic</CardTitle>
            <CardDescription>
              Total traffic and detected anomalies over the last 24 hours.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={trafficChartConfig} className="h-[300px] w-full">
              <AreaChart data={trafficData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="time"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value) => value}
                />
                 <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Area
                  dataKey="total"
                  type="natural"
                  fill="var(--color-total)"
                  fillOpacity={0.4}
                  stroke="var(--color-total)"
                />
                <Area
                  dataKey="anomalies"
                  type="natural"
                  fill="var(--color-anomalies)"
                  fillOpacity={0.4}
                  stroke="var(--color-anomalies)"
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="col-span-1 lg:col-span-3">
          <CardHeader>
            <CardTitle>Anomaly Types</CardTitle>
            <CardDescription>
              Distribution of detected anomaly types.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={anomalyChartConfig} className="h-[300px] w-full">
                <PieChart>
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Pie
                    data={anomalyData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    strokeWidth={5}
                  />
                </PieChart>
              </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Alerts</CardTitle>
          <CardDescription>
            A list of the most recent security alerts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Severity</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Source IP</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alertsLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  </TableRow>
                ))
              ) : recentAlerts && recentAlerts.length > 0 ? (
                recentAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell>
                      <Badge variant={getBadgeVariant(alert.severity)}>
                        {alert.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>{alert.timestamp}</TableCell>
                    <TableCell>{alert.type}</TableCell>
                    <TableCell>{alert.sourceIP}</TableCell>
                    <TableCell>{alert.status}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No recent alerts.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
