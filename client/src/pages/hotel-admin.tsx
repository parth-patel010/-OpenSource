import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import HotelNavbar from "@/components/hotel-admin/hotel-navbar";
import HotelSidebar from "@/components/hotel-admin/hotel-sidebar";
import HotelDashboard from "@/components/hotel-admin/hotel-dashboard";
import HotelMenu from "@/components/hotel-admin/hotel-menu-fixed";
import MenuTemplate from "@/components/hotel-admin/menu-template";
import Orders from "@/components/hotel-admin/orders";
import HotelLogin from "@/components/hotel-admin/hotel-login";
import AddMenuItem from "@/components/hotel-admin/add-menu-item";
import ViewAllItems from "@/components/hotel-admin/view-all-items";
import ViewAllCategories from "@/components/hotel-admin/view-all-categories";
import { HotelFeedback } from "@/components/hotel-admin/feedback";
import HotelSettings from "@/components/hotel-admin/hotel-settings";

export default function HotelAdmin() {
  const [match, params] = useRoute("/:hotelName/admin");
  const [location] = useLocation();
  const [activeSection, setActiveSection] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);

  // Get hotel name from URL
  const hotelSlug = params?.hotelName || "";

  // Check hotel session
  const { data: hotelSession, isLoading: sessionLoading, error: sessionError } = useQuery({
    queryKey: ['/api/hotel/me'],
    retry: false,
  });

  // Handle hash-based routing for template page - always call this hook
  useEffect(() => {
    if (location.includes("#template")) {
      setActiveSection("template");
    }
  }, [location]);

  // Show login if not authenticated
  if (sessionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-600">Checking authentication...</span>
        </div>
      </div>
    );
  }

  if (sessionError || !hotelSession) {
    return <HotelLogin redirectSlug={hotelSlug} />;
  }

  // Verify the URL matches the authenticated hotel
  if ((hotelSession as any).slug !== hotelSlug) {
    return <HotelLogin redirectSlug={hotelSlug} />;
  }

  const hotelData = {
    name: (hotelSession as any).name,
    logo: "🏨",
  };

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
    // Clear hash when navigating away from template
    if (section !== "template" && window.location.hash === "#template") {
      window.location.hash = "";
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <HotelDashboard 
          hotelName={hotelData.name} 
          onAddMenuItem={() => handleSectionChange("add-item")}
          onViewAllItems={() => handleSectionChange("view-items")}
          onViewAllCategories={() => handleSectionChange("view-categories")}

          onViewTemplate={() => handleSectionChange("template")}
        />;

      case "template":
        return <MenuTemplate hotelName={hotelData.name} onBack={() => handleSectionChange("dashboard")} />;
      case "add-item":
        return <AddMenuItem 
          hotelName={hotelData.name} 
          onBack={() => handleSectionChange("dashboard")} 
        />;
      case "view-items":
        return <ViewAllItems 
          hotelName={hotelData.name} 
          onBack={() => handleSectionChange("dashboard")}
          onAddItem={() => handleSectionChange("add-item")}
        />;
      case "view-categories":
        return <ViewAllCategories 
          hotelName={hotelData.name} 
          onBack={() => handleSectionChange("dashboard")}
          onViewItems={() => handleSectionChange("view-items")}
        />;
      case "orders":
        return <Orders />;
      case "feedback":
        return <HotelFeedback />;
      case "settings":
        return <HotelSettings />;
      default:
        return <HotelDashboard 
          hotelName={hotelData.name} 
          onAddMenuItem={() => handleSectionChange("add-item")}
          onViewAllItems={() => handleSectionChange("view-items")}
          onViewAllCategories={() => handleSectionChange("view-categories")}
        />;
    }
  };

  if (!match) {
    return <div>Hotel not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <HotelNavbar hotelData={hotelData} />
      <HotelSidebar
        activeSection={activeSection}
        setActiveSection={handleSectionChange}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />
      
      {/* Main Content */}
      <div className={`transition-all duration-300 pt-16 pl-0 lg:pl-0 ${collapsed ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <div className="p-3 sm:p-4 lg:p-6">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}