
import { DashboardLayout } from "@/components/dashboard-layout";
import { FirebaseClientProvider } from "@/firebase/client-provider";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <FirebaseClientProvider><DashboardLayout>{children}</DashboardLayout></FirebaseClientProvider>;
}
