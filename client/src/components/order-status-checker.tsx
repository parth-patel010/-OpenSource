import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, Receipt } from "lucide-react";
import { MultipleOrdersStatusPopup } from "./multiple-orders-status-popup";

interface OrderStatusCheckerProps {
  template: any;
  hotelId?: number;
  isPreview?: boolean;
}

export function OrderStatusChecker({ template, hotelId, isPreview = false }: OrderStatusCheckerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [showOrderStatus, setShowOrderStatus] = useState(false);
  const [searchedOrders, setSearchedOrders] = useState<any[]>([]);
  const [searchError, setSearchError] = useState("");

  const handleCheckStatus = async () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      setSearchError("Please enter both name and phone number to check order status.");
      return;
    }
    
    setSearchError("");
    
    try {
      // Search for orders by customer name, phone, and hotel
      const response = await fetch(`/api/orders/search?customer_name=${encodeURIComponent(customerName.trim())}&customer_phone=${encodeURIComponent(customerPhone.trim())}&hotel_id=${hotelId}`);
      
      if (!response.ok) {
        setSearchError("Unable to search orders. Please try again.");
        return;
      }
      
      const orders = await response.json();
      
      if (orders.length === 0) {
        setSearchError("No orders found for this name and phone number. Please check your details.");
        return;
      }
      
      // Filter orders from the past 30 minutes
      // The database stores times incorrectly with timezone issues
      // The server is in IST (UTC+5:30) but database returns UTC times that are 5.5 hours behind
      // So we need to add 5.5 hours to the database times to get the correct local time
      const now = Date.now();
      const thirtyMinutesAgo = now - (30 * 60 * 1000);
      const timezoneOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds for IST
      
      console.log('Current time (browser):', new Date(now).toISOString());
      console.log('30 minutes ago cutoff:', new Date(thirtyMinutesAgo).toISOString());
      
      const recentOrders = orders.filter((order: any) => {
        // Add timezone offset to database time to get correct local time
        const orderTime = new Date(order.created_at).getTime() + timezoneOffset;
        const isRecent = orderTime >= thirtyMinutesAgo;
        console.log(`Order ${order.id} DB time:`, new Date(order.created_at).toISOString(), 'Corrected time:', new Date(orderTime).toISOString(), 'Is recent (30m):', isRecent);
        return isRecent;
      });
      
      console.log('Found recent orders:', recentOrders.length, 'out of', orders.length, 'total orders');
      
      if (recentOrders.length === 0) {
        setSearchError("No orders found in the past 30 minutes. Your orders may be older than 30 minutes.");
        return;
      }
      
      setSearchedOrders(recentOrders);
      setShowOrderStatus(true);
      setIsOpen(false);
      
    } catch (error) {
      setSearchError("Error searching for orders. Please try again.");
      console.error("Order search error:", error);
    }
  };

  const buttonStyle = {
    background: `linear-gradient(135deg, ${template.colors.primary} 0%, ${template.colors.secondary} 100%)`,
    color: 'white',
    border: 'none',
    transition: 'all 0.2s ease',
  };

  const hoverStyle = {
    transform: 'translateY(-1px)',
    boxShadow: `0 4px 12px ${template.colors.primary}40`,
  };

  if (isPreview) {
    return (
      <Button 
        style={buttonStyle}
        className="fixed bottom-4 right-20 z-50 shadow-lg hover:shadow-xl transition-all duration-200 rounded-full w-14 h-14"
        disabled
      >
        <Receipt className="w-5 h-5" />
      </Button>
    );
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button 
            style={buttonStyle}
            className="fixed bottom-4 right-20 z-50 shadow-lg hover:shadow-xl transition-all duration-200 rounded-full w-14 h-14"
            onMouseEnter={(e) => {
              Object.assign(e.currentTarget.style, hoverStyle);
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '';
            }}
          >
            <Receipt className="w-5 h-5" />
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Search className="w-5 h-5" />
              <span>Check Food Status</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            <div>
              <Label htmlFor="customer-name">Customer Name</Label>
              <Input
                id="customer-name"
                type="text"
                placeholder="Enter your name used for the order"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setSearchError("");
                }}
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter the name you used when placing your order
              </p>
            </div>

            <div>
              <Label htmlFor="customer-phone">Phone Number</Label>
              <Input
                id="customer-phone"
                type="tel"
                placeholder="Your phone number"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  setSearchError("");
                }}
                className="mt-1"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Required to verify your order
              </p>
            </div>

            {searchError && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3">
                <p className="text-sm text-red-600">{searchError}</p>
              </div>
            )}

            <Button 
              onClick={handleCheckStatus}
              disabled={!customerName.trim() || !customerPhone.trim()}
              className="w-full"
              style={buttonStyle}
            >
              Check Status
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Order Status Popup */}
      {searchedOrders.length > 0 && (
        <MultipleOrdersStatusPopup 
          isOpen={showOrderStatus}
          onClose={() => {
            setShowOrderStatus(false);
            setSearchedOrders([]);
            setCustomerName("");
            setCustomerPhone("");
            setSearchError("");
          }}
          orders={searchedOrders}
        />
      )}
    </>
  );
}