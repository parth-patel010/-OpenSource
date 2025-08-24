import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AdminLogin from "@/components/admin/admin-login";
import AdminNavbar from "@/components/admin/admin-navbar";
import AdminSidebar from "@/components/admin/admin-sidebar";
import Dashboard from "@/components/admin/dashboard";
import Hotels from "@/components/admin/hotels";
import RegisterHotel from "@/components/admin/register-hotel";

export default function Admin() {
  const [location] = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminData, setAdminData] = useState<{ id: number; email: string } | null>(null);
  
  // Determine active section from URL
  const getActiveSectionFromUrl = (url: string) => {
    if (url.includes('/register-hotel')) return 'register-hotel';
    if (url.includes('/hotels')) return 'hotels';
    return 'dashboard';
  };
  
  const [activeSection, setActiveSection] = useState(() => getActiveSectionFromUrl(location));

  // Check if admin is already logged in
  const { data: adminSession, isLoading: sessionLoading } = useQuery({
    queryKey: ["/api/admin/me"],
    queryFn: async () => {
      const response = await fetch("/api/admin/me", {
        credentials: "include",
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          return null; // Not authenticated
        }
        throw new Error("Failed to check session");
      }
      
      return response.json();
    },
    retry: false,
  });

  useEffect(() => {
    if (adminSession) {
      setIsAuthenticated(true);
      setAdminData(adminSession);
    } else if (!sessionLoading) {
      setIsAuthenticated(false);
      setAdminData(null);
    }
  }, [adminSession, sessionLoading]);

  // Update active section when URL changes
  useEffect(() => {
    setActiveSection(getActiveSectionFromUrl(location));
  }, [location]);

  const handleLoginSuccess = (admin: { id: number; email: string }) => {
    setIsAuthenticated(true);
    setAdminData(admin);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAdminData(null);
  };

  // Show loading state while checking session
  if (sessionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-600 dark:text-gray-400">Checking authentication...</span>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <Dashboard />;
      case "hotels":
        return <Hotels />;
      case "register-hotel":
        return <RegisterHotel />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavbar 
        adminEmail={adminData?.email}
        onLogout={handleLogout}
      />
      <div className="flex relative">
        <AdminSidebar 
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
        />
        <main className="flex-1 w-full lg:ml-64 ml-0 transition-all duration-300">
          <div className="p-4 lg:p-6 pt-20 w-full box-border">
            <div className="max-w-none w-full">
              {renderContent()}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}