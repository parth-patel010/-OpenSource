import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Clock, Package, Receipt, CheckCircle, AlertCircle, Utensils } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface MultipleOrdersStatusPopupProps {
  isOpen: boolean;
  onClose: () => void;
  orders: any[];
}

interface Order {
  id: number;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  table_number: number | null;
  total_amount: string;
  status: string;
  notes: string | null;
  payment_method: string;
  payment_status: string;
  created_at: string;
  updated_at: string;
  items?: any[];
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'pending':
      return <Clock className="w-4 h-4" />;
    case 'preparing':
      return <Utensils className="w-4 h-4" />;
    case 'ready':
      return <Package className="w-4 h-4" />;
    case 'delivered':
      return <CheckCircle className="w-4 h-4" />;
    case 'cancelled':
      return <AlertCircle className="w-4 h-4" />;
    default:
      return <Receipt className="w-4 h-4" />;
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'preparing':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'ready':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'delivered':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'cancelled':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

function getStatusMessage(status: string) {
  switch (status) {
    case 'pending':
      return 'Your order has been received and is waiting to be prepared';
    case 'preparing':
      return 'Your order is being prepared by our kitchen staff';
    case 'ready':
      return 'Your order is ready for pickup or delivery';
    case 'delivered':
      return 'Your order has been completed';
    case 'cancelled':
      return 'This order has been cancelled';
    default:
      return 'Order status unknown';
  }
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) {
    return 'Just now';
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
  } else if (diffInMinutes < 1440) {
    const hours = Math.floor(diffInMinutes / 60);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString();
  }
}

export function MultipleOrdersStatusPopup({ isOpen, onClose, orders }: MultipleOrdersStatusPopupProps) {
  const [detailedOrders, setDetailedOrders] = useState<Order[]>([]);

  // Fetch detailed order information for each order
  useEffect(() => {
    if (isOpen && orders.length > 0) {
      const fetchOrderDetails = async () => {
        try {
          const orderPromises = orders.map(async (order) => {
            const response = await fetch(`/api/orders/${order.id}`);
            if (response.ok) {
              return await response.json();
            }
            return order; // Fallback to basic order data
          });
          
          const detailedOrdersData = await Promise.all(orderPromises);
          setDetailedOrders(detailedOrdersData);
        } catch (error) {
          console.error("Error fetching order details:", error);
          setDetailedOrders(orders); // Fallback to basic order data
        }
      };

      fetchOrderDetails();
    }
  }, [isOpen, orders]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Receipt className="w-5 h-5" />
            <span>Your Recent Orders (Past 30 Minutes)</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {detailedOrders.length === 0 ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-600">Loading order details...</p>
            </div>
          ) : (
            detailedOrders.map((order) => (
              <Card key={order.id} className="border-2">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Order #{order.order_number}
                    </CardTitle>
                    <Badge className={`${getStatusColor(order.status)} flex items-center space-x-1`}>
                      {getStatusIcon(order.status)}
                      <span className="capitalize">{order.status}</span>
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{formatTime(order.created_at)} • {formatDate(order.created_at)}</span>
                    {order.table_number && (
                      <span>Table {order.table_number}</span>
                    )}
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="space-y-3">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-sm text-blue-700 flex items-center space-x-2">
                        {getStatusIcon(order.status)}
                        <span>{getStatusMessage(order.status)}</span>
                      </p>
                    </div>

                    {/* Order Items */}
                    {order.items && order.items.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Order Items:</h4>
                        <div className="space-y-2">
                          {order.items.map((item: any, index: number) => (
                            <div key={index} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-b-0">
                              <div className="flex-1">
                                <span className="font-medium">{item.menu_item_name || `Item ${item.menu_item_id}`}</span>
                                <span className="text-gray-600 ml-2">× {item.quantity}</span>
                                {item.special_instructions && (
                                  <p className="text-xs text-gray-500 mt-1">Note: {item.special_instructions}</p>
                                )}
                              </div>
                              <span className="font-medium">₹{parseFloat(item.total_price || '0').toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <Separator />
                    
                    {/* Total and Payment Info */}
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-600">
                        <p>Payment: {order.payment_method === 'cash' ? 'Cash on Delivery' : order.payment_method}</p>
                        <p className="capitalize">Status: {order.payment_status.replace('_', ' ')}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">₹{parseFloat(order.total_amount).toFixed(2)}</p>
                        <p className="text-xs text-gray-500">Total Amount</p>
                      </div>
                    </div>

                    {order.notes && (
                      <div className="bg-gray-50 border border-gray-200 rounded p-2">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Note:</span> {order.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {detailedOrders.length > 0 && (
          <div className="pt-4 border-t">
            <p className="text-sm text-gray-600 text-center">
              Showing {detailedOrders.length} order{detailedOrders.length > 1 ? 's' : ''} from the past 30 minutes
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}