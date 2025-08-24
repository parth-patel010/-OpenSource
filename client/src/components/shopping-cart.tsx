import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, Plus, Minus, X, User, Phone, MapPin, Banknote, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { OrderStatusPopup } from "@/components/order-status-popup";


export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  special_instructions?: string;
}

interface ShoppingCartProps {
  hotelId: number;
  hotelName: string;
  hotelData?: any; // Add hotel data to access GST settings
  items: CartItem[];
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemoveItem: (id: number) => void;
  onClearCart: () => void;
}

export default function ShoppingCartComponent({ 
  hotelId, 
  hotelName,
  hotelData,
  items, 
  onUpdateQuantity, 
  onRemoveItem, 
  onClearCart 
}: ShoppingCartProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [paymentMode] = useState<'cash'>('cash');
  const [showOrderStatus, setShowOrderStatus] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState<number | null>(null);
  const [customerCheckResult, setCustomerCheckResult] = useState<any>(null);
  const [showFeedbackHistory, setShowFeedbackHistory] = useState(false);
  const [checkingCustomer, setCheckingCustomer] = useState(false);
  const [selectedPendingOrders, setSelectedPendingOrders] = useState<number[]>([]);
  const [showPendingOrders, setShowPendingOrders] = useState(false);
  const { toast } = useToast();



  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  
  // Calculate totals including pending orders if selected
  const cartSubtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const pendingOrdersTotal = selectedPendingOrders.length > 0 && customerCheckResult?.pendingOrders 
    ? customerCheckResult.pendingOrders
        .filter((order: any) => selectedPendingOrders.includes(order.id))
        .reduce((sum: number, order: any) => sum + parseFloat(order.total_amount), 0)
    : 0;
  
  const subtotal = cartSubtotal + pendingOrdersTotal;
  
  // Calculate GST if enabled
  const gstEnabled = hotelData?.gst_enabled || false;
  const gstPercentage = hotelData?.gst_percentage || 0;
  const gstAmount = gstEnabled ? (subtotal * gstPercentage / 100) : 0;
  const totalAmount = subtotal + gstAmount;

  // Submit order mutation
  const submitOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      console.log("Frontend: Submitting order data:", orderData);
      const response = await apiRequest("/api/orders", "POST", orderData);
      const result = await response.json();
      console.log("Frontend: Order response:", result);
      return result;
    },
    onSuccess: (data) => {
      console.log("Frontend: Order success:", data);
      
      // Cash payment only
      toast({
        title: "Order Placed Successfully!",
        description: "Your order has been sent to the restaurant. Payment will be made in cash.",
      });
      
      // Show order status popup
      setCompletedOrderId(data.id);
      setShowOrderStatus(true);
      
      onClearCart();
      setIsOpen(false);
      resetForm();
    },
    onError: (error) => {
      console.error("Frontend: Submit order error:", error);
      toast({
        title: "Order Failed",
        description: `Failed to place your order: ${error.message}`,
        variant: "destructive"
      });
    }
  });

  const resetForm = () => {
    setCustomerName("");
    setCustomerPhone("");
    setTableNumber("");
    setOrderNotes("");
    setCustomerCheckResult(null);
    setShowFeedbackHistory(false);
    setSelectedPendingOrders([]);
    setShowPendingOrders(false);
  };

  // Check customer feedback history and recent orders
  const checkCustomerHistory = async (name: string, phone: string) => {
    if (!name.trim() || !phone.trim() || phone.trim().length < 10) return;
    
    setCheckingCustomer(true);
    try {
      // First check for recent orders within the last hour
      const recentOrdersResponse = await apiRequest("/api/orders/check-recent", "POST", {
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        hotel_id: hotelId
      });
      const recentOrdersResult = await recentOrdersResponse.json();
      
      if (recentOrdersResult.hasRecentOrders && recentOrdersResult.canMerge) {
        // Set the recent orders for potential merging
        const customerResult = {
          status: "recent_orders_found",
          message: `Found ${recentOrdersResult.recentOrders.length} recent order(s) from the last hour. You can merge them with your new order!`,
          pendingOrders: recentOrdersResult.recentOrders.filter((order: any) => order.status === 'pending'),
          recentOrders: recentOrdersResult.recentOrders
        };
        setCustomerCheckResult(customerResult);
        setShowPendingOrders(true);
        
        toast({
          title: "Recent Orders Found!",
          description: customerResult.message,
        });
        return;
      }
      
      // If no recent orders, check for regular customer history
      const response = await apiRequest("/api/orders/check-customer", "POST", {
        customer_name: name.trim(),
        customer_phone: phone.trim() || null,
        hotel_id: hotelId
      });
      const result = await response.json();
      setCustomerCheckResult(result);
      
      // Handle different customer check results
      if (result.status === "returning_customer_with_pending_orders" || 
          result.status === "existing_customer_with_pending_orders" ||
          result.status === "new_customer_with_pending_orders") {
        setShowPendingOrders(true);
        setShowFeedbackHistory(result.feedbackHistory?.length > 0);
        toast({
          title: "Pending Orders Found!",
          description: result.message,
        });
      } else if (result.status === "returning_customer_with_feedback" && result.feedbackHistory?.length > 0) {
        setShowFeedbackHistory(true);
        toast({
          title: "Welcome Back!",
          description: result.message,
        });
      } else if (result.status === "existing_customer_can_add_phone" && result.feedbackHistory?.length > 0) {
        setShowFeedbackHistory(true);
        toast({
          title: "Welcome Back!",
          description: result.message,
        });
      } else if (result.status === "existing_customer_needs_phone") {
        toast({
          title: "Phone Number Required",
          description: result.message,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error checking customer:", error);
    } finally {
      setCheckingCustomer(false);
    }
  };



  const handleSubmitOrder = () => {
    if (!customerName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your name to place the order.",
        variant: "destructive"
      });
      return;
    }

    if (!customerPhone.trim()) {
      toast({
        title: "Phone Number Required",
        description: "Please enter your phone number to place the order.",
        variant: "destructive"
      });
      return;
    }

    if (customerPhone.trim().length < 10) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number (minimum 10 digits).",
        variant: "destructive"
      });
      return;
    }

    if (items.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Please add items to your cart before placing an order.",
        variant: "destructive"
      });
      return;
    }

    const orderData = {
      hotel_id: hotelId,
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim() || undefined,
      table_number: tableNumber.trim() ? parseInt(tableNumber.trim()) : undefined,
      items: items.map(item => ({
        menu_item_id: item.id,
        quantity: item.quantity,
        price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
        special_instructions: item.special_instructions || undefined
      })),
      total_amount: totalAmount,
      status: 'pending',
      notes: orderNotes.trim() || undefined,
      payment_method: paymentMode,
      payment_status: paymentMode === 'cash' ? 'cash_on_delivery' : 'pending',
      // Include selected pending orders for consolidation
      consolidate_with_orders: selectedPendingOrders.length > 0 ? selectedPendingOrders : undefined
    };

    submitOrderMutation.mutate(orderData);
  };

  if (totalItems === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button 
            className="bg-red-600 hover:bg-red-700 text-white shadow-lg rounded-full h-12 w-12 sm:h-14 sm:w-14 relative"
            size="icon"
          >
            <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
            <Badge 
              className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-yellow-500 text-black min-w-[20px] h-5 sm:min-w-[24px] sm:h-6 rounded-full flex items-center justify-center text-xs font-bold"
            >
              {totalItems}
            </Badge>
          </Button>
        </DialogTrigger>
        
        <DialogContent className="mx-4 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Your Order ({totalItems} items)
            </DialogTitle>
            <DialogDescription>
              Review your order and provide your details to place the order.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Cart Items */}
            <div className="space-y-3">
              <h3 className="font-semibold">Order Items</h3>
              {items.map((item) => (
                <Card key={item.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium">{item.name}</h4>
                      <p className="text-sm text-gray-600">₹{item.price} each</p>
                      {item.special_instructions && (
                        <p className="text-sm text-blue-600 mt-1">
                          Note: {item.special_instructions}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onUpdateQuantity(item.id, Math.max(0, item.quantity - 1))}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:text-red-700"
                        onClick={() => onRemoveItem(item.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="text-right mt-2">
                    <div className="text-sm text-gray-600">
                      <p>Item Total: ₹{(item.price * item.quantity).toFixed(2)}</p>
                      {gstEnabled && (
                        <p>GST ({gstPercentage}%): ₹{((item.price * item.quantity) * gstPercentage / 100).toFixed(2)}</p>
                      )}
                    </div>
                    <p className="font-semibold">
                      Subtotal: ₹{gstEnabled ? 
                        ((item.price * item.quantity) * (1 + gstPercentage / 100)).toFixed(2) : 
                        (item.price * item.quantity).toFixed(2)
                      }
                    </p>
                  </div>
                </Card>
              ))}
            </div>

            <Separator />

            {/* Customer Information */}
            <div className="space-y-4">
              <h3 className="font-semibold">Your Information</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name" className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    Name *
                  </Label>
                  <Input
                    id="name"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      // Check customer history when both name and phone are provided
                      if (e.target.value.trim() && customerPhone.trim().length >= 10) {
                        checkCustomerHistory(e.target.value, customerPhone);
                      }
                    }}
                    placeholder="Your full name"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="phone" className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    Phone *
                  </Label>
                  <Input
                    id="phone"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      // Check customer history when both name and phone are provided
                      if (customerName.trim() && e.target.value.trim().length >= 10) {
                        checkCustomerHistory(customerName, e.target.value);
                      }
                    }}
                    placeholder="Your phone number (required)"
                    required
                    minLength={10}
                  />
                  {checkingCustomer && (
                    <p className="text-xs text-blue-600 mt-1">Checking customer history...</p>
                  )}
                </div>
              </div>

              {/* Customer Feedback History */}
              {showFeedbackHistory && customerCheckResult?.feedbackHistory?.length > 0 && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border">
                  <h4 className="font-medium text-blue-900 mb-3">Your Previous Feedback</h4>
                  <div className="space-y-3 max-h-40 overflow-y-auto">
                    {customerCheckResult.feedbackHistory.slice(0, 3).map((feedback: any, index: number) => (
                      <div key={feedback.id} className="bg-white p-3 rounded border">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < feedback.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-500">
                            {new Date(feedback.order_date).toLocaleDateString()}
                          </span>
                        </div>
                        {feedback.feedback_text && (
                          <p className="text-sm text-gray-700">{feedback.feedback_text}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          Order Total: ₹{feedback.total_amount}
                        </p>
                      </div>
                    ))}
                  </div>
                  {customerCheckResult.feedbackHistory.length > 3 && (
                    <p className="text-xs text-blue-600 mt-2">
                      Showing 3 of {customerCheckResult.feedbackHistory.length} reviews
                    </p>
                  )}
                </div>
              )}

              {/* Pending Orders Selection */}
              {showPendingOrders && customerCheckResult?.pendingOrders?.length > 0 && (
                <div className="mt-4 p-4 bg-orange-50 rounded-lg border">
                  <h4 className="font-medium text-orange-900 mb-3">Your Pending Orders</h4>
                  <p className="text-sm text-orange-700 mb-3">
                    Select which pending orders to combine with your current order:
                  </p>
                  <div className="space-y-3 max-h-40 overflow-y-auto">
                    {customerCheckResult.pendingOrders.map((order: any, index: number) => (
                      <div key={order.id} className="bg-white p-3 rounded border">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <input
                                type="checkbox"
                                id={`order-${order.id}`}
                                checked={selectedPendingOrders.includes(order.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedPendingOrders([...selectedPendingOrders, order.id]);
                                  } else {
                                    setSelectedPendingOrders(selectedPendingOrders.filter(id => id !== order.id));
                                  }
                                }}
                                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                              />
                              <label htmlFor={`order-${order.id}`} className="font-medium text-sm">
                                Order #{order.order_number}
                              </label>
                              <span className="text-xs text-gray-500">
                                {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString()}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 ml-6">
                              {order.items?.map((item: any, itemIndex: number) => (
                                <div key={itemIndex}>
                                  {item.quantity}x {item.menu_item_name} - ₹{item.price_per_item}
                                </div>
                              ))}
                            </div>
                            <p className="text-sm font-semibold text-orange-900 mt-2 ml-6">
                              Total: ₹{order.total_amount}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {selectedPendingOrders.length > 0 && (
                    <p className="text-xs text-orange-600 mt-2">
                      {selectedPendingOrders.length} order(s) selected for combination
                    </p>
                  )}
                </div>
              )}
              
              <div>
                <Label htmlFor="table" className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  Table Number (optional)
                </Label>
                <Input
                  id="table"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Table number or location"
                />
              </div>
              
              <div>
                <Label htmlFor="notes">Special Instructions (optional)</Label>
                <Textarea
                  id="notes"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Any special requests or dietary requirements..."
                  rows={3}
                />
              </div>

              {/* Payment Information */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Payment Method</Label>
                <div className="flex items-center space-x-3 p-3 border rounded-lg bg-green-50">
                  <Banknote className="w-4 h-4 text-green-600" />
                  <div>
                    <div className="font-medium text-green-800">Cash Payment</div>
                    <div className="text-sm text-green-600">Pay with cash when your order arrives</div>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Order Summary */}
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
              
              {/* Cart Items Subtotal */}
              <div className="flex justify-between text-gray-700">
                <span>Cart Items ({items.length} item{items.length !== 1 ? 's' : ''}):</span>
                <span>₹{cartSubtotal.toFixed(2)}</span>
              </div>
              
              {/* Pending Orders Subtotal (if any selected) */}
              {pendingOrdersTotal > 0 && (
                <div className="flex justify-between text-orange-700">
                  <span>Previous Orders ({selectedPendingOrders.length}):</span>
                  <span>+ ₹{pendingOrdersTotal.toFixed(2)}</span>
                </div>
              )}
              
              <Separator className="my-2" />
              
              {/* Combined Subtotal */}
              <div className="flex justify-between font-medium text-gray-900">
                <span>Subtotal (before tax):</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              
              {/* GST Calculation Details */}
              {gstEnabled ? (
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm text-blue-800">
                      <span>Base Amount:</span>
                      <span>₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-blue-800">
                      <span>GST ({gstPercentage}%):</span>
                      <span>+ ₹{gstAmount.toFixed(2)}</span>
                    </div>
                    <Separator className="my-2 border-blue-200" />
                    <div className="flex justify-between font-semibold text-blue-900">
                      <span>Amount with GST:</span>
                      <span>₹{totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-blue-600 mt-2 text-center">
                    Calculation: ₹{subtotal.toFixed(2)} + ({gstPercentage}% of ₹{subtotal.toFixed(2)}) = ₹{totalAmount.toFixed(2)}
                  </p>
                </div>
              ) : (
                <div className="bg-gray-50 p-2 rounded border text-center">
                  <p className="text-sm text-gray-600">No GST applicable</p>
                </div>
              )}
              
              <Separator className="my-3" />
              
              {/* Final Total */}
              <div className="flex justify-between text-xl font-bold text-green-700 bg-green-50 p-3 rounded-lg border border-green-200">
                <span>Total to Pay:</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>
              
              {/* Additional Info */}
              <div className="text-center">
                {gstEnabled && (
                  <p className="text-xs text-blue-600 mb-1">
                    GST is included in the total amount
                  </p>
                )}
                {pendingOrdersTotal > 0 && (
                  <p className="text-xs text-orange-600">
                    Including {selectedPendingOrders.length} previous pending order(s)
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  Payment: Cash on delivery
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <Button 
                variant="outline" 
                onClick={onClearCart}
                className="flex-1"
              >
                Clear Cart
              </Button>
              <Button 
                onClick={handleSubmitOrder}
                disabled={submitOrderMutation.isPending || !customerName.trim()}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                {submitOrderMutation.isPending ? "Placing Order..." : "Place Order"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Order Status Popup */}
      {completedOrderId && (
        <OrderStatusPopup 
          isOpen={showOrderStatus}
          onClose={() => setShowOrderStatus(false)}
          orderId={completedOrderId}
        />
      )}
    </div>
  );
}