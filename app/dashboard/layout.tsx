import { Sidebar } from "@/components/dashboard/sidebar";
import { verifySession } from "@/lib/auth/dal";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await verifySession();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        userName={session.user?.name ?? "Creator"}
        userEmail={session.user?.email ?? "No email available"}
      />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
