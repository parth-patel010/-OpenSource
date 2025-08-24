import { useState } from "react";
import { 
  LayoutDashboard, 
  Building2, 
  PlusCircle, 
  LogOut, 
  Menu, 
  X,
  QrCode
} from "lucide-react";
import { Button } from "@/components/ui/button";
import logoImage from "@/assets/logo.png";

interface AdminSidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function AdminSidebar({ 
  activeSection, 
  setActiveSection, 
  collapsed, 
  setCollapsed 
}: AdminSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "hotels", label: "Hotels", icon: Building2 },
    { id: "register-hotel", label: "Register Hotel", icon: PlusCircle },
  ];

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const toggleMobileSidebar = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <>
      {/* Mobile Menu Button - Only visible on mobile */}
      <Button
        variant="ghost"
        size="sm"
        className="fixed top-4 left-4 z-[60] lg:hidden bg-white shadow-md border border-gray-200"
        onClick={toggleMobileSidebar}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-200 z-50 lg:z-30 transition-all duration-300 pt-16 
          ${collapsed ? 'lg:w-16' : 'lg:w-64'} 
          ${mobileOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0'}`}
      >
        <div className="p-4 space-y-2">
          {/* Logo Section */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <img 
                src={logoImage} 
                alt="EatNSay Logo" 
                className="w-8 h-8 object-contain"
              />
              {(!collapsed || mobileOpen) && (
                <div>
                  <span className="text-lg font-bold text-[var(--text-primary)]">EatNSay</span>
                  <p className="text-xs text-gray-500">Admin Panel</p>
                </div>
              )}
            </div>
            
            {/* Desktop Hamburger Toggle - Hidden on Mobile */}
            <div className="hidden lg:block">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleSidebar}
                className="p-2"
              >
                <Menu className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Menu Items */}
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveSection(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors ${
                activeSection === item.id
                  ? 'bg-[var(--primary-blue)] text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              } ${collapsed && !mobileOpen ? 'lg:justify-center' : 'space-x-3'}`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {(!collapsed || mobileOpen) && (
                <span className="font-medium truncate">
                  {item.label}
                </span>
              )}
            </button>
          ))}

          {/* Logout Button */}
          <button
            className={`w-full flex items-center px-3 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors mt-8 ${
              collapsed && !mobileOpen ? 'lg:justify-center' : 'space-x-3'
            }`}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {(!collapsed || mobileOpen) && (
              <span className="font-medium truncate">
                Logout
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}