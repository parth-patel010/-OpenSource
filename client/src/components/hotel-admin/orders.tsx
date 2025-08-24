import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Clock, Phone, MapPin, User, ShoppingCart, DollarSign, Eye, Printer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/use-websocket";
import { apiRequest } from "@/lib/queryClient";
import type { Order } from "@shared/schema";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  ready: "bg-green-100 text-green-800",
  delivered: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
};

const statusLabels = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function Orders() {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [summaryDialogOpen, setSummaryDialogOpen] = useState(false);
  const [showMergeableOrders, setShowMergeableOrders] = useState(false);
  const [selectedMergeOrders, setSelectedMergeOrders] = useState<number[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Format payment method for display
  const formatPaymentMethod = (method: string) => {
    if (method === 'cash_on_delivery') return 'Cash on Table';
    return method.charAt(0).toUpperCase() + method.slice(1);
  };

  // Print order summary function
  const printOrderSummary = (order: Order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast({
        title: "Print Error",
        description: "Unable to open print window. Please check popup blocker settings.",
        variant: "destructive"
      });
      return;
    }

    const summary = generateOrderSummaryHTML(order);
    printWindow.document.write(summary);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  // View order summary function
  const viewOrderSummary = (order: Order) => {
    setSelectedOrder(order);
    setSummaryDialogOpen(true);
  };

  // Generate order summary HTML for printing
  const generateOrderSummaryHTML = (order: Order) => {
    const hotelName = hotelSession?.name || "Restaurant";
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Order #${order.order_number || order.id} Receipt</title>
        <style>
          @page { 
            size: A4; 
            margin: 15mm; 
          }
          body { 
            font-family: 'Arial', sans-serif; 
            font-size: 14px;
            line-height: 1.4;
            margin: 0; 
            padding: 10px; 
            max-width: 100%; 
            background: white;
            color: #333;
            page-break-inside: avoid;
          }
          .header { 
            text-align: center; 
            font-weight: bold; 
            font-size: 24px; 
            margin-bottom: 20px; 
            border-bottom: 2px solid #333;
            padding-bottom: 15px;
            color: #2c3e50;
          }
          .order-info { 
            margin-bottom: 20px; 
            font-size: 14px;
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
          }
          .order-info div { 
            margin: 10px 0; 
            display: flex;
            justify-content: space-between;
            padding: 5px 0;
          }
          .order-info span:first-child {
            font-weight: bold;
            color: #2c3e50;
          }
          .items-header { 
            font-weight: bold; 
            margin: 20px 0 15px 0; 
            border-bottom: 2px solid #333; 
            padding-bottom: 8px; 
            font-size: 18px;
            color: #2c3e50;
            text-align: center;
          }
          .item { 
            display: flex; 
            justify-content: space-between; 
            margin: 15px 0; 
            font-size: 16px;
            align-items: flex-start;
            padding: 10px;
            border-bottom: 1px dotted #ccc;
          }
          .item:hover {
            background: #f8f9fa;
          }
          .item-name { 
            flex: 1; 
            padding-right: 20px;
            font-weight: 500;
          }
          .item-price { 
            text-align: right; 
            min-width: 100px;
            font-weight: bold;
            font-size: 18px;
            color: #27ae60;
          }
          .total-section {
            border-top: 3px solid #333; 
            padding-top: 15px; 
            margin-top: 20px;
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
          }
          .total-line { 
            font-weight: bold; 
            display: flex; 
            justify-content: space-between; 
            font-size: 18px;
            margin: 8px 0;
            color: #2c3e50;
          }
          .notes { 
            margin: 30px 0; 
            padding: 20px; 
            border: 2px solid #e74c3c;
            border-radius: 8px;
            font-size: 16px;
            background: #fdf2f2;
          }
          .payment-info {
            margin: 30px 0;
            font-size: 18px;
            background: #e8f5e8;
            padding: 20px;
            border-radius: 8px;
          }
          .payment-info div {
            display: flex;
            justify-content: space-between;
            margin: 10px 0;
            padding: 5px 0;
          }
          .payment-info span:first-child {
            font-weight: bold;
            color: #2c3e50;
          }
          .footer { 
            text-align: center; 
            margin-top: 20px; 
            font-size: 12px; 
            border-top: 2px solid #333;
            padding-top: 15px;
            color: #7f8c8d;
            page-break-inside: avoid;
          }
          .thank-you {
            font-size: 16px;
            font-weight: bold;
            color: #2c3e50;
            margin-bottom: 8px;
          }
          @media print { 
            body { 
              margin: 0; 
              padding: 5mm; 
              font-size: 12px;
            } 
            .header { font-size: 20px; }
            .total-line { font-size: 16px; }
            .item { font-size: 12px; }
            .order-info { font-size: 12px; }
            .footer { font-size: 10px; }
            .thank-you { font-size: 14px; }
          }
        </style>
      </head>
      <body>
        <div class="header">${hotelName.toUpperCase()}</div>
        
        <div class="order-info">
          <div><span>Order Number:</span><span>#${order.order_number || order.id}</span></div>
          <div><span>Customer Name:</span><span>${order.customer_name}</span></div>
          ${order.customer_phone ? `<div><span>Phone Number:</span><span>${order.customer_phone}</span></div>` : ''}
          ${order.table_number ? `<div><span>Table Number:</span><span>${order.table_number}</span></div>` : ''}
          <div><span>Order Date:</span><span>${new Date(order.created_at).toLocaleString('en-IN', { 
            weekday: 'long',
            day: '2-digit', 
            month: 'long', 
            year: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
          })}</span></div>
          <div><span>Order Status:</span><span>${statusLabels[order.status]}</span></div>
        </div>
        
        <div class="items-header">ORDERED ITEMS</div>
        ${order.items && order.items.length > 0 ? order.items.map((item: any) => `
          <div class="item">
            <div class="item-name">
              <strong>${item.menu_item_name || `Item ${item.menu_item_id}`}</strong>
              ${item.quantity > 1 ? `<br><em>Quantity: ${item.quantity}</em>` : ''}
              ${item.special_instructions ? `<br><small style="color: #e74c3c; font-style: italic;">Special Instructions: ${item.special_instructions}</small>` : ''}
            </div>
            <div class="item-price">₹${parseFloat(item.total_price || (item.quantity * (item.unit_price || item.price || 0))).toFixed(2)}</div>
          </div>
        `).join('') : '<div class="item">No items found</div>'}
        
        <div class="total-section">
          <div class="total-line">
            <div>TOTAL AMOUNT</div>
            <div>₹${parseFloat(order.total_amount.toString()).toFixed(2)}</div>
          </div>
        </div>
        
        ${order.notes ? `<div class="notes"><strong>Special Notes:</strong><br>${order.notes}</div>` : ''}
        
        <div class="payment-info">
          <div><span>Payment Method:</span><span>${formatPaymentMethod(order.payment_method)}</span></div>
          <div><span>Payment Status:</span><span>${order.payment_status === 'cash_on_delivery' ? 'Cash on Table' : order.payment_status}</span></div>
        </div>
        
        <div class="footer">
          <div class="thank-you">Thank you for dining with us!</div>
          <div>We hope you enjoyed your meal</div>
          <div>Receipt generated on: ${new Date().toLocaleString('en-IN', { 
            weekday: 'long',
            day: '2-digit', 
            month: 'long', 
            year: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
          })}</div>
        </div>
      </body>
      </html>
    `;
  };

  // Fetch orders
  const { data: orders = [], isLoading, error } = useQuery<Order[]>({
    queryKey: ['/api/hotel/orders'],
  });

  // Fetch mergeable orders (orders from same customer within 30 minutes)
  const { data: mergeableOrders = [], isLoading: isLoadingMergeable } = useQuery<Order[]>({
    queryKey: ['/api/hotel/orders/mergeable'],
    enabled: showMergeableOrders,
  });

  // Fetch hotel session data to get the hotel name
  const { data: hotelSession } = useQuery<{id: number, name: string, slug: string, menu_url: string, status: string, phone?: string}>({
    queryKey: ['/api/hotel/me'],
  });

  // WebSocket for real-time order notifications
  useWebSocket({
    hotelId: hotelSession?.id,
    onNewOrder: (order) => {
      // Automatically refresh orders when new order comes in
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/orders'] });
    }
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: number; status: string }) => {
      return await apiRequest(`/api/hotel/orders/${orderId}/status`, "POST", { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/orders'] });
      toast({
        title: "Order Updated",
        description: "Order status has been updated successfully."
      });
    },
    onError: (error) => {
      console.error("Update order status error:", error);
      toast({
        title: "Error",
        description: "Failed to update order status. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Merge orders mutation
  const mergeOrdersMutation = useMutation({
    mutationFn: async (orderIds: number[]) => {
      return await apiRequest('/api/hotel/orders/merge', "POST", { order_ids: orderIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/hotel/orders/mergeable'] });
      setSelectedMergeOrders([]);
      toast({
        title: "Orders Merged",
        description: "Selected orders have been successfully merged into one order."
      });
    },
    onError: (error) => {
      console.error("Merge orders error:", error);
      toast({
        title: "Error",
        description: "Failed to merge orders. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Filter orders
  const filteredOrders = orders.filter(order => 
    filterStatus === "all" || order.status === filterStatus
  );

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="text-center text-red-600">
          <p>Error loading orders. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Orders</h2>
          <p className="text-gray-600">Manage customer orders and track status</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            onClick={() => setShowMergeableOrders(!showMergeableOrders)}
            className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
          >
            {showMergeableOrders ? "Hide" : "Show"} Mergeable Orders
          </Button>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="preparing">Preparing</SelectItem>
              <SelectItem value="ready">Ready</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Orders Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold">{orders.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold">
                  {orders.filter(o => o.status === 'pending').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Preparing</p>
                <p className="text-2xl font-bold">
                  {orders.filter(o => o.status === 'preparing').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold">
                  ₹{orders.reduce((sum, order) => sum + parseFloat(order.total_amount.toString()), 0).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mergeable Orders Section */}
      {showMergeableOrders && (
        <Card className="mb-6 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg text-blue-800">Orders That Can Be Merged</CardTitle>
            <CardDescription className="text-blue-600">
              Orders from the same customer within 30 minutes that can be combined
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingMergeable ? (
              <div className="text-center py-4">
                <div className="animate-pulse text-blue-600">Loading mergeable orders...</div>
              </div>
            ) : mergeableOrders.length === 0 ? (
              <div className="text-center py-4 text-blue-600">
                <p>No orders can be merged at this time</p>
                <p className="text-sm text-blue-500 mt-1">Orders from the same customer within 30 minutes will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Group mergeable orders by customer */}
                {Object.entries(
                  mergeableOrders.reduce((groups: any, order: any) => {
                    const key = `${order.customer_name}-${order.customer_phone}`;
                    if (!groups[key]) groups[key] = [];
                    groups[key].push(order);
                    return groups;
                  }, {})
                ).map(([customerKey, customerOrders]: [string, any]) => (
                  <div key={customerKey} className="border border-blue-200 rounded-lg p-4 bg-white">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900">{(customerOrders as any[])[0].customer_name}</h4>
                        <p className="text-sm text-gray-600">{(customerOrders as any[])[0].customer_phone}</p>
                        <p className="text-sm text-blue-600">{(customerOrders as any[]).length} orders can be merged</p>
                      </div>
                      <Button
                        onClick={() => {
                          const orderIds = (customerOrders as any[]).map(order => order.id);
                          mergeOrdersMutation.mutate(orderIds);
                        }}
                        disabled={mergeOrdersMutation.isPending}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        {mergeOrdersMutation.isPending ? "Merging..." : "Merge Orders"}
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(customerOrders as any[]).map((order: any) => (
                        <div key={order.id} className="border border-gray-200 rounded p-3 bg-gray-50">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">Order #{order.order_number || order.id}</p>
                              <p className="text-sm text-gray-600">{new Date(order.created_at).toLocaleTimeString()}</p>
                              <p className="text-sm text-gray-600">{order.items?.length || 0} items</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">₹{parseFloat(order.total_amount.toString()).toFixed(2)}</p>
                              <Badge className={statusColors[order.status]} style={{ fontSize: '0.7rem' }}>
                                {statusLabels[order.status]}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-3 p-2 bg-blue-100 rounded text-center">
                      <p className="text-sm font-medium text-blue-800">
                        Total: ₹{(customerOrders as any[]).reduce((sum: number, order: any) => sum + parseFloat(order.total_amount.toString()), 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">
              <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg mb-2">No orders found</p>
              <p className="text-sm">Orders will appear here when customers place them.</p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => (
            <Card key={order.id} className="border-l-4 border-l-blue-500">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Order #{order.order_number || order.id}</CardTitle>
                    <CardDescription className="flex items-center space-x-4 mt-1">
                      <span className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        {order.customer_name}
                      </span>
                      {order.customer_phone && (
                        <span className="flex items-center">
                          <Phone className="h-4 w-4 mr-1" />
                          {order.customer_phone}
                        </span>
                      )}
                      {order.table_number && (
                        <span className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          Table {order.table_number}
                        </span>
                      )}
                      <span className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(order.created_at).toLocaleString()}
                      </span>
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge className={statusColors[order.status]}>
                      {statusLabels[order.status]}
                    </Badge>
                    <span className="text-lg font-semibold">₹{parseFloat(order.total_amount.toString()).toFixed(2)}</span>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                {/* Order Items */}
                <div className="space-y-2 mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">Order Details:</h4>
                  {(order.items && order.items.length > 0) ? order.items.map((item: any, index: number) => (
                    <div key={item.id || index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                      <div className="flex-1">
                        <p className="font-medium">{item.menu_item_name || `Item ${item.menu_item_id}`}</p>
                        {item.special_instructions && (
                          <p className="text-sm text-gray-600 mt-1">
                            Note: {item.special_instructions}
                          </p>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <p className="font-medium">
                          {item.quantity} × ₹{parseFloat(item.unit_price || item.price || 0).toFixed(2)}
                        </p>
                        <p className="text-sm text-gray-600">
                          ₹{parseFloat(item.total_price || (item.quantity * (item.unit_price || item.price || 0))).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  )) : (
                    <p className="text-sm text-gray-500 italic">No item details available</p>
                  )}
                </div>

                {/* Order Notes */}
                {order.notes && (
                  <div className="mb-4 p-3 bg-gray-50 rounded">
                    <p className="text-sm font-medium text-gray-700">Notes:</p>
                    <p className="text-sm text-gray-600 mt-1">{order.notes}</p>
                  </div>
                )}

                <Separator className="my-4" />

                {/* Status Update and Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">Update Status:</span>
                    <Select 
                      value={order.status} 
                      onValueChange={(status) => updateStatusMutation.mutate({ orderId: order.id, status })}
                      disabled={updateStatusMutation.isPending}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="preparing">Preparing</SelectItem>
                        <SelectItem value="ready">Ready</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => viewOrderSummary(order)}
                      className="ml-2"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Summary
                    </Button>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="text-xl font-bold">₹{parseFloat(order.total_amount.toString()).toFixed(2)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Order Summary Dialog */}
      <Dialog open={summaryDialogOpen} onOpenChange={setSummaryDialogOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Summary</DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-4">
              {/* Order Header */}
              <div className="text-center border-b pb-4">
                <h3 className="text-lg font-bold">{(hotelSession?.name || "RESTAURANT").toUpperCase()}</h3>
                <p className="text-sm text-gray-600">Order #{selectedOrder.id}</p>
              </div>

              {/* Customer Info */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Customer:</span>
                  <span className="text-sm">{selectedOrder.customer_name}</span>
                </div>
                {selectedOrder.customer_phone && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Phone:</span>
                    <span className="text-sm">{selectedOrder.customer_phone}</span>
                  </div>
                )}
                {selectedOrder.table_number && (
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Table:</span>
                    <span className="text-sm">{selectedOrder.table_number}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Date:</span>
                  <span className="text-sm">{new Date(selectedOrder.created_at).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Status:</span>
                  <Badge className={statusColors[selectedOrder.status]}>
                    {statusLabels[selectedOrder.status]}
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* Items */}
              <div>
                <h4 className="font-medium mb-3">ITEMS ORDERED</h4>
                <div className="space-y-2">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item: any, index: number) => (
                      <div key={item.id || index} className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-medium text-sm">
                            {item.menu_item_name || `Item ${item.menu_item_id}`}
                            {item.quantity > 1 && <span className="text-gray-600"> (x{item.quantity})</span>}
                          </p>
                          {item.special_instructions && (
                            <p className="text-xs text-gray-600 mt-1">
                              Note: {item.special_instructions}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            ₹{parseFloat(item.total_price || (item.quantity * (item.unit_price || item.price || 0))).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No item details available</p>
                  )}
                </div>
              </div>

              <Separator />

              {/* Total */}
              <div className="flex justify-between items-center font-bold">
                <span>TOTAL</span>
                <span>₹{parseFloat(selectedOrder.total_amount.toString()).toFixed(2)}</span>
              </div>

              {/* Notes */}
              {selectedOrder.notes && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Notes</h4>
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                      {selectedOrder.notes}
                    </p>
                  </div>
                </>
              )}

              {/* Payment Info */}
              <Separator />
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Payment Method:</span>
                  <span>{formatPaymentMethod(selectedOrder.payment_method)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Status:</span>
                  <span>{selectedOrder.payment_status === 'cash_on_delivery' ? 'Cash on Table' : selectedOrder.payment_status}</span>
                </div>
              </div>

              {/* Print Button */}
              <div className="pt-4">
                <Button 
                  onClick={() => printOrderSummary(selectedOrder)} 
                  className="w-full"
                  variant="default"
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Print Order
                </Button>
              </div>

              <div className="text-center text-xs text-gray-500 pt-2">
                Thank you for your order!<br />
                Generated on {new Date().toLocaleString()}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}