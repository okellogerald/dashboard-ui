import { AppSidebar } from "@/components/app-shell/app-sidebar";
import { AppTopbar } from "@/components/app-shell/app-topbar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-[1680px] flex-col lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <AppSidebar />
        <div className="flex min-h-screen min-w-0 flex-col">
          <AppTopbar />
          <main className="flex-1 px-4 py-6 sm:px-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
