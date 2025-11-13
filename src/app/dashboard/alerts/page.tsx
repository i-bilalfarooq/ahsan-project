"use client";

import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import type { Alert } from "@/lib/types";
import { collection, query, where } from "firebase/firestore";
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

export default function AlertsPage() {
  const [severityFilter, setSeverityFilter] = useState<Alert["severity"] | "All">("All");
  const firestore = useFirestore();

  const alertsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const baseQuery = collection(firestore, "alerts");
    if (severityFilter === "All") {
      return baseQuery;
    }
    return query(baseQuery, where("severity", "==", severityFilter));
  }, [firestore, severityFilter]);

  const { data: alerts, isLoading } = useCollection<Alert>(alertsQuery);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alerts"
        description="Review and manage all detected security alerts."
      />

      <Card>
        <CardHeader>
          <CardTitle>Alert Log</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" onValueChange={(value) => setSeverityFilter(value as any)}>
            <TabsList className="grid w-full grid-cols-4 md:w-auto md:inline-flex">
              <TabsTrigger value="All">All</TabsTrigger>
              <TabsTrigger value="High">High Severity</TabsTrigger>
              <TabsTrigger value="Medium">Medium Severity</TabsTrigger>
              <TabsTrigger value="Low">Low Severity</TabsTrigger>
            </TabsList>
            <TabsContent value={severityFilter}>
                <AlertTable alerts={alerts} isLoading={isLoading} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function AlertTable({ alerts, isLoading }: { alerts: Alert[] | null, isLoading: boolean }) {
  if (isLoading) {
    return (
        <div className="rounded-md border mt-4">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Severity</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Source IP</TableHead>
                        <TableHead>Destination IP</TableHead>
                        <TableHead>Protocol</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>
                        <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {[...Array(10)].map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                            <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                            <TableCell><MoreHorizontal className="h-4 w-4 text-muted-foreground" /></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
  }

  return (
    <div className="rounded-md border mt-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Severity</TableHead>
            <TableHead>Timestamp</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Source IP</TableHead>
            <TableHead>Destination IP</TableHead>
            <TableHead>Protocol</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alerts && alerts.length > 0 ? (
            alerts.map((alert) => (
              <TableRow key={alert.id}>
                <TableCell>
                  <Badge variant={getBadgeVariant(alert.severity)}>
                    {alert.severity}
                  </Badge>
                </TableCell>
                <TableCell>{alert.timestamp}</TableCell>
                <TableCell>{alert.type}</TableCell>
                <TableCell>{alert.sourceIP}</TableCell>
                <TableCell>{alert.destIP}</TableCell>
                <TableCell>{alert.protocol}</TableCell>
                <TableCell>{alert.status}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem>Mark as Resolved</DropdownMenuItem>
                      <DropdownMenuItem>Investigate</DropdownMenuItem>
                      <DropdownMenuItem>Create Report</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={8} className="h-24 text-center">
                No alerts found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}