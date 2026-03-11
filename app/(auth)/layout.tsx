export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Dot-Trail</p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">Creator Dashboard</h1>
        </div>
        {children}
      </div>
    </div>
  );
}
