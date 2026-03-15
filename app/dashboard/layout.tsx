import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { verifySession } from "@/lib/auth/dal";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await verifySession();

  return (
    <DashboardShell
      userName={session.user?.name ?? "Creator"}
      userEmail={session.user?.email ?? "No email available"}
    >
      {children}
    </DashboardShell>
  );
}
