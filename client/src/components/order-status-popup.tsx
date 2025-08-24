import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Star, Clock, CheckCircle, XCircle, Truck, ChefHat } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface OrderItem {
  id: number;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  special_instructions?: string;
  menu_item_name?: string;
}

interface Order {
  id: number;
  order_number?: number;
  hotel_id: number;
  customer_name: string;
  customer_phone?: string;
  table_number?: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  notes?: string;
  created_at: string;
  items: OrderItem[];
}

interface OrderStatusPopupProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: number;
}

const statusConfig = {
  pending: { icon: Clock, color: "bg-yellow-500", text: "Order Received", description: "Your order is being processed" },
  confirmed: { icon: CheckCircle, color: "bg-blue-500", text: "Order Confirmed", description: "Your order has been confirmed" },
  preparing: { icon: ChefHat, color: "bg-orange-500", text: "Preparing", description: "Your delicious food is being prepared" },
  ready: { icon: Truck, color: "bg-green-500", text: "Ready", description: "Your order is ready for pickup/delivery" },
  delivered: { icon: CheckCircle, color: "bg-green-600", text: "Delivered", description: "Order completed successfully" },
  cancelled: { icon: XCircle, color: "bg-red-500", text: "Cancelled", description: "Order was cancelled" }
};

export function OrderStatusPopup({ isOpen, onClose, orderId }: OrderStatusPopupProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [existingFeedback, setExistingFeedback] = useState<any>(null);

  // Generate random rating between 4-5 stars as default
  const generateDefaultRating = () => {
    return Math.random() > 0.5 ? 5 : 4;
  };

  useEffect(() => {
    if (isOpen && orderId) {
      fetchOrder();
      checkExistingFeedback();
    }
  }, [isOpen, orderId]);

  useEffect(() => {
    if (order?.status === 'delivered' && !existingFeedback) {
      setRating(generateDefaultRating());
      setShowFeedback(true);
    }
  }, [order?.status, existingFeedback]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/orders/${orderId}`);
      if (response.ok) {
        const orderData = await response.json();
        setOrder(orderData);
      }
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkExistingFeedback = async () => {
    try {
      const response = await fetch(`/api/feedback/order/${orderId}`);
      if (response.ok) {
        const feedback = await response.json();
        setExistingFeedback(feedback);
      }
    } catch (error) {
      console.error('Error checking feedback:', error);
    }
  };

  const submitFeedback = async () => {
    if (!order || rating === 0) return;

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: order.id,
          hotel_id: order.hotel_id,
          customer_name: order.customer_name,
          customer_phone: order.customer_phone,
          rating,
          feedback_text: feedbackText,
        }),
      });

      if (response.ok) {
        setFeedbackSubmitted(true);
        setTimeout(() => {
          setShowFeedback(false);
        }, 2000);
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  const StatusIcon = order ? statusConfig[order.status].icon : Clock;
  const statusInfo = order ? statusConfig[order.status] : statusConfig.pending;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="text-center">Order Status</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : order ? (
          <div className="space-y-6">
            {/* Order Status */}
            <div className="text-center space-y-4">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`w-16 h-16 mx-auto rounded-full ${statusInfo.color} flex items-center justify-center`}
              >
                <StatusIcon className="w-8 h-8 text-white" />
              </motion.div>
              
              <div>
                <h3 className="text-lg font-semibold">{statusInfo.text}</h3>
                <p className="text-sm text-muted-foreground">{statusInfo.description}</p>
              </div>

              <Badge variant="outline" className="text-sm">
                Order #{order.order_number || order.id}
              </Badge>
            </div>

            <Separator />

            {/* Order Details */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Customer:</span>
                <span className="font-medium">{order.customer_name}</span>
              </div>
              
              {order.table_number && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Table:</span>
                  <span className="font-medium">#{order.table_number}</span>
                </div>
              )}

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Amount:</span>
                <span className="font-semibold text-green-600">₹{order.total_amount}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Order Time:</span>
                <span>{new Date(order.created_at).toLocaleString()}</span>
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Order Items:</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm bg-muted/50 p-2 rounded">
                    <span>{item.menu_item_name || `Item ${item.menu_item_id}`} x{item.quantity}</span>
                    <span>₹{item.total_price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Feedback Section */}
            <AnimatePresence>
              {showFeedback && order.status === 'delivered' && !existingFeedback && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 border-t pt-4"
                >
                  {!feedbackSubmitted ? (
                    <>
                      <h4 className="font-medium text-center">How was your experience?</h4>
                      
                      {/* Star Rating */}
                      <div className="flex justify-center space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setRating(star)}
                            className="focus:outline-none"
                          >
                            <Star
                              className={`w-8 h-8 transition-colors ${
                                star <= rating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300 hover:text-yellow-400"
                              }`}
                            />
                          </button>
                        ))}
                      </div>

                      {/* Feedback Text */}
                      <Textarea
                        placeholder="Share your feedback (optional)"
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        className="resize-none"
                        rows={3}
                      />

                      <Button onClick={submitFeedback} className="w-full">
                        Submit Feedback
                      </Button>
                    </>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-4"
                    >
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                      <h4 className="font-medium text-green-600">Thank you for your feedback!</h4>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {existingFeedback && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center space-x-1 mb-1">
                  <span className="text-sm font-medium">Your Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= existingFeedback.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                {existingFeedback.feedback_text && (
                  <p className="text-sm text-muted-foreground mt-2">{existingFeedback.feedback_text}</p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Order not found</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}