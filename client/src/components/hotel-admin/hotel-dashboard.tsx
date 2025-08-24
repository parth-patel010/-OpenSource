import { motion } from "framer-motion";
import { useState } from "react";
import { 
  MenuSquare, 
  Layers3, 
  Eye, 
  Plus,
  TrendingUp,
  Clock,
  QrCode,
  Download,
  ExternalLink,

} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QRCode } from "@/components/ui/qr-code";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useHotelAdminNotifications } from "@/hooks/use-hotel-admin-notifications";
import { useWebSocket } from "@/hooks/use-websocket";
import StaffAlertPopup from "@/components/hotel/staff-alert-popup";
import { TrialStatusBanner } from "./trial-status-banner";
import OrderNotificationPopup from "./order-notification-popup";


interface HotelDashboardProps {
  hotelName: string;
  onAddMenuItem?: () => void;
  onViewAllItems?: () => void;
  onViewAllCategories?: () => void;
  onViewMenu?: () => void;
  onViewTemplate?: () => void;
}

export default function HotelDashboard({ hotelName, onAddMenuItem, onViewAllItems, onViewAllCategories, onViewMenu, onViewTemplate }: HotelDashboardProps) {
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);
  const [showOrderPopup, setShowOrderPopup] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch hotel session data to get the correct slug
  const { data: hotelSession } = useQuery<{id: number, name: string, slug: string, menu_url: string, status: string, phone?: string}>({
    queryKey: ['/api/hotel/me'],
  });

  // Fetch dashboard statistics from API
  const { data: dashboardStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/hotel/dashboard/stats'],
    enabled: true,
  });

  // Hotel notification system
  const {
    notifications,
    unreadCount,
    activeAlert,
    dismissAlert,
    error
  } = useHotelAdminNotifications(hotelSession?.slug || "");

  // WebSocket for real-time notifications
  useWebSocket({
    hotelId: hotelSession?.id,
    onNewOrder: (order) => {
      // Add order to pending orders list
      setPendingOrders(prev => [...prev, order]);
      setShowOrderPopup(true);
      
      // Also show toast for backup notification
      toast({
        title: "🍽️ New Order Received!",
        description: `Order from ${order.customer_name} - Table ${order.table_number}`,
        duration: 6000,
      });
      
      // Refresh orders and dashboard stats
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/dashboard/stats'] });
    },
    onStaffCall: (notification) => {
      toast({
        title: "🔔 Staff Call Alert!",
        description: `Table ${notification.table_number} needs assistance`,
        duration: 6000,
      });
      // Refresh notifications
      queryClient.invalidateQueries({ queryKey: [`/api/hotel/notifications/${hotelSession?.slug}`] });
    },
    onMessage: (message) => {
      console.log('Real-time notification:', message);
    }
  });

  // Add category mutation
  const addCategoryMutation = useMutation({
    mutationFn: async (name: string) => {
      return await apiRequest('/api/hotel/categories', 'POST', { name });
    },
    onSuccess: () => {
      toast({
        title: "Category Added",
        description: "New category has been added successfully",
      });
      setCategoryName("");
      setIsAddCategoryOpen(false);
      // Invalidate and refetch dashboard stats and categories
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/categories'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add category",
        variant: "destructive",
      });
    }
  });

  // Handle add category submission
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (categoryName.trim()) {
      addCategoryMutation.mutate(categoryName.trim());
    }
  };

  // Handle order dismissal
  const handleDismissOrder = (orderId: string) => {
    setPendingOrders(prev => prev.filter(order => order.id.toString() !== orderId));
    if (pendingOrders.length <= 1) {
      setShowOrderPopup(false);
    }
  };

  // Handle dismiss all orders
  const handleDismissAllOrders = () => {
    setPendingOrders([]);
    setShowOrderPopup(false);
  };



  // Generate the menu URL for QR code using the actual hotel slug
  const menuUrl = (hotelSession as any)?.slug 
    ? `${window.location.origin}/${(hotelSession as any).slug}/menu`
    : `${window.location.origin}/${hotelName.toLowerCase().replace(/\s+/g, '-')}/menu`;
  
  const downloadQRCode = () => {
    const link = document.createElement('a');
    link.href = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(menuUrl)}&format=png`;
    link.download = `${hotelName}-qr-code.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Loading state
  if (statsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Welcome back, {hotelName}!
            </h1>
            <p className="text-gray-600 mt-1">Loading dashboard data...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Check if we have menu content
  const hasMenuContent = dashboardStats && ((dashboardStats as any).totalMenuItems > 0 || (dashboardStats as any).totalCategories > 0);
  const menuType = "template"; // "template" or "upload"
  
  // Create stats array with real data
  const stats = [
    {
      title: "Menu Items",
      value: (dashboardStats as any)?.totalMenuItems?.toString() || "0",
      change: (dashboardStats as any)?.totalMenuItems > 0 ? "+12%" : "0%",
      trend: "up",
      icon: MenuSquare,
      color: "bg-blue-500",
      lightColor: "bg-blue-50",
      textColor: "text-blue-600"
    },
    {
      title: "Categories",
      value: (dashboardStats as any)?.totalCategories?.toString() || "0",
      change: (dashboardStats as any)?.totalCategories > 0 ? "+2" : "0",
      trend: "up",
      icon: Layers3,
      color: "bg-green-500",
      lightColor: "bg-green-50",
      textColor: "text-green-600"
    },
    {
      title: "Total Visits",
      value: (dashboardStats as any)?.totalViews?.toLocaleString() || "0",
      change: (dashboardStats as any)?.totalViews > 0 ? "+18%" : "0%",
      trend: "up",
      icon: Eye,
      color: "bg-purple-500",
      lightColor: "bg-purple-50",
      textColor: "text-purple-600"
    }
  ];

  const recentMenuItems = (dashboardStats as any)?.recentMenuItems || [];
  const recentCategories = (dashboardStats as any)?.recentCategories || [];

  // Calculate trial days remaining if hotel is in pending status
  const calculateTrialDaysRemaining = (createdAt: string, status: string) => {
    if (status !== 'pending') return undefined;
    const registrationDate = new Date(createdAt);
    const currentDate = new Date();
    const daysDifference = Math.floor((currentDate.getTime() - registrationDate.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, 3 - daysDifference);
  };

  const trialDaysRemaining = hotelSession ? calculateTrialDaysRemaining((hotelSession as any).created_at || new Date().toISOString(), hotelSession.status) : undefined;

  return (
    <div className="space-y-6">
      {/* Trial Status Banner */}
      {hotelSession && (hotelSession.status === 'pending' || hotelSession.status === 'inactive') && (
        <TrialStatusBanner 
          status={hotelSession.status}
          trialDaysRemaining={trialDaysRemaining}
          hotelName={hotelSession.name}
        />
      )}

      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
            Welcome back, {hotelName}!
          </h1>
          <p className="text-gray-600 mt-1">Here's what's happening with your menu today.</p>
        </div>

      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                      <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${stat.lightColor} ${stat.textColor}`}>
                        <TrendingUp className="w-3 h-3" />
                        <span>{stat.change}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                
                {/* Mini Chart Effect */}
                <div className="mt-4">
                  <div className="flex space-x-1">
                    {[...Array(12)].map((_, i) => (
                      <div
                        key={i}
                        className={`h-2 w-2 rounded-full ${stat.color} opacity-${Math.floor(Math.random() * 5 + 3)}0`}
                        style={{ height: `${Math.random() * 20 + 8}px` }}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6">
        {/* QR Code Section */}
        <div>
          {/* QR Code Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <QrCode className="w-5 h-5 text-[var(--primary-blue)]" />
            <span>Menu QR Code</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {hasMenuContent ? (
            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6">
              {/* QR Code Display */}
              <div className="flex-shrink-0 w-full sm:w-auto flex justify-center lg:justify-start">
                <div className="flex flex-col items-center">
                  <QRCode 
                    value={menuUrl} 
                    size={180} 
                    className="mx-auto lg:mx-0"
                  />
                  <p className="text-xs text-gray-500 text-center mt-2">
                    Scan to view menu
                  </p>
                </div>
              </div>

              {/* QR Code Info */}
              <div className="flex-1 space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Menu QR Code Active</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Customers can scan this QR code to view your {menuType === 'template' ? 'custom menu template' : 'uploaded menu images'}.
                  </p>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-green-800 text-sm font-medium">Menu Live</span>
                    </div>
                    <p className="text-green-700 text-xs mt-1">
                      URL: {menuUrl}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full">
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-center space-x-2 w-full sm:w-auto"
                    onClick={() => window.open(menuUrl, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Preview Menu</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-center space-x-2 w-full sm:w-auto"
                    onClick={downloadQRCode}
                  >
                    <Download className="w-4 h-4" />
                    <span>Download QR</span>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <QrCode className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Menu Content</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Create a menu template to generate your QR code for customers.
              </p>
              <div className="flex justify-center">
                <Button 
                  className="bg-[var(--primary-blue)] hover:bg-blue-700 w-full sm:w-auto"
                  onClick={onViewTemplate}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Menu Template
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Menu Items */}
        <Card>
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold flex items-center space-x-2">
              <MenuSquare className="w-5 h-5 text-[var(--primary-blue)]" />
              <span>Recent Menu Items</span>
            </CardTitle>
            <Button variant="outline" size="sm" onClick={onViewAllItems} className="w-full sm:w-auto">View All</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentMenuItems.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">{item.name}</h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <span>{item.category}</span>
                      <span>•</span>
                      <span className="font-medium text-green-600">{item.price}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{item.addedAt}</span>
                  </div>
                </div>
              ))}
              
              {/* Add Menu Item Button */}
              <Button 
                className="w-full mt-4 border-dashed border-2 bg-[var(--primary-blue)] hover:bg-blue-700 text-white border-[var(--primary-blue)]"
                onClick={onAddMenuItem}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Menu Item
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Categories */}
        <Card>
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold flex items-center space-x-2">
              <Layers3 className="w-5 h-5 text-[var(--primary-blue)]" />
              <span>Recent Categories</span>
            </CardTitle>
            <Button variant="outline" size="sm" onClick={onViewAllCategories} className="w-full sm:w-auto">View All</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentCategories.map((category: any) => (
                <div key={category.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">{category.name}</h4>
                    <p className="text-sm text-gray-600">{category.itemCount} items</p>
                  </div>
                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{category.addedAt}</span>
                  </div>
                </div>
              ))}
              
              {/* Add Category Button */}
              <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full mt-4 border-dashed border-2 text-gray-600 hover:text-[var(--primary-blue)] hover:border-[var(--primary-blue)]"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Category
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Category</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddCategory} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="category-name">Category Name</Label>
                      <Input
                        id="category-name"
                        type="text"
                        placeholder="e.g., Appetizers, Main Course, Desserts"
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsAddCategoryOpen(false)}
                        disabled={addCategoryMutation.isPending}
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={addCategoryMutation.isPending || !categoryName.trim()}
                      >
                        {addCategoryMutation.isPending ? "Adding..." : "Add Category"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staff Alert Popup */}
      <StaffAlertPopup
        notification={activeAlert}
        isOpen={!!activeAlert}
        onDismiss={dismissAlert}
      />

      {/* Order Notification Popup */}
      <OrderNotificationPopup
        orders={pendingOrders}
        isOpen={showOrderPopup}
        onDismissOrder={handleDismissOrder}
        onDismissAll={handleDismissAllOrders}
      />

    </div>
  );
}