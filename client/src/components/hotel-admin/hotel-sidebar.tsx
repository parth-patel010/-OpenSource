import { useState } from "react";
import { 
  LayoutDashboard, 
  MenuSquare, 
  FileText, 
  ShoppingCart,
  LogOut, 
  Menu, 
  X,
  QrCode,
  MessageSquare,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import logoImage from "@/assets/logo.png";

interface HotelSidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function HotelSidebar({ 
  activeSection, 
  setActiveSection, 
  collapsed, 
  setCollapsed 
}: HotelSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const toggleMobile = () => {
    setMobileOpen(!mobileOpen);
  };

  const menuItems = [
    { 
      id: "dashboard", 
      label: "Dashboard", 
      icon: LayoutDashboard 
    },
    { 
      id: "template", 
      label: "Menu Template", 
      icon: FileText 
    },
    { 
      id: "orders", 
      label: "Orders", 
      icon: ShoppingCart 
    },
    { 
      id: "feedback", 
      label: "Customer Feedback", 
      icon: MessageSquare 
    },
    { 
      id: "settings", 
      label: "Settings", 
      icon: Settings 
    },
  ];

  const handleMenuClick = (id: string) => {
    setActiveSection(id);
    setMobileOpen(false); // Close mobile menu after selection
  };

  const handleLogout = () => {
    // Handle logout logic here
    console.log("Logging out...");
  };

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleMobile}
        className="fixed top-4 left-4 z-50 lg:hidden p-2"
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>
      {/* Sidebar */}
      <div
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
                  <p className="text-xs text-gray-500">Hotel Admin</p>
                </div>
              )}
            </div>
            
            {/* Hamburger Toggle - Desktop Only */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className="hidden lg:flex p-2"
            >
              <Menu className="w-4 h-4" />
            </Button>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuClick(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors
                    ${isActive 
                      ? 'bg-[var(--primary-blue)] text-white' 
                      : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {(!collapsed || mobileOpen) && (
                    <span className="text-sm font-medium">{item.label}</span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Logout Button */}
          <div className="absolute bottom-4 left-4 right-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-2 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {(!collapsed || mobileOpen) && (
                <span className="text-sm font-medium">Logout</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}