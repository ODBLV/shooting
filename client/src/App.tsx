import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme-provider";
import { AuthProvider, useAuth } from "@/lib/auth";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import { UserSidebar } from "@/components/user-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminTournaments from "@/pages/admin/tournaments";
import AdminParticipants from "@/pages/admin/participants";
import AdminResults from "@/pages/admin/results";
import AdminTournamentDetail from "@/pages/admin/tournament-detail";
import UserDashboard from "@/pages/user/dashboard";
import UserTournaments from "@/pages/user/tournaments";
import TournamentDetails from "@/pages/user/tournament-details";
import Gallery from "@/pages/gallery";

function LoadingScreen() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="space-y-4 w-full max-w-md px-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}

function AuthGuard({ children, requireAdmin }: { children: React.ReactNode; requireAdmin?: boolean }) {
  const { user, isLoading } = useAuth();

  const effectiveUser = user || (() => {
    try {
      const token = localStorage.getItem("auth_token");
      const stored = localStorage.getItem("auth_user");
      if (token && stored) return JSON.parse(stored);
    } catch {}
    return null;
  })();

  if (isLoading) return <LoadingScreen />;
  if (!effectiveUser) return <Navigate to="/login" replace />;
  if (requireAdmin && effectiveUser.role !== "admin") return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
}

function AdminLayout() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <AuthGuard requireAdmin>
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AdminSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center justify-between gap-4 px-4 py-2 border-b bg-background sticky top-0 z-50">
              <SidebarTrigger data-testid="button-admin-sidebar-toggle" />
              <ThemeToggle />
            </header>
            <main className="flex-1 overflow-auto">
              <Routes>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="tournaments" element={<AdminTournaments />} />
                <Route path="tournaments/:id" element={<AdminTournamentDetail />} />
                <Route path="participants" element={<AdminParticipants />} />
                <Route path="results" element={<AdminResults />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </AuthGuard>
  );
}

function UserLayout() {
  const style = {
    "--sidebar-width": "15rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <AuthGuard>
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <UserSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center justify-between gap-4 px-4 py-2 border-b bg-background sticky top-0 z-50">
              <SidebarTrigger data-testid="button-user-sidebar-toggle" />
              <ThemeToggle />
            </header>
            <main className="flex-1 overflow-auto">
              <Routes>
                <Route path="dashboard" element={<UserDashboard />} />
                <Route path="tournaments" element={<UserTournaments />} />
                <Route path="tournaments/:id" element={<TournamentDetails />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </AuthGuard>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/*" element={<AdminLayout />} />
      <Route path="/*" element={<UserLayout />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <TooltipProvider>
          <AuthProvider>
            <Toaster />
            <AppRoutes />
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
