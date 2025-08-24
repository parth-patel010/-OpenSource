import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, Clock, User, MapPin, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect, useRef, useState } from "react";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: string;
  special_instructions?: string;
}

interface Order {
  id: string | number;
  order_number?: string;
  customer_name: string;
  customer_phone?: string;
  table_number?: string | number;
  total_amount: number | string;
  status: string;
  items?: OrderItem[];
  created_at: string;
  special_instructions?: string;
  notes?: string;
}

interface OrderNotificationPopupProps {
  orders: Order[];
  isOpen: boolean;
  onDismissOrder: (orderId: string) => void;
  onDismissAll: () => void;
}

export default function OrderNotificationPopup({ 
  orders, 
  isOpen, 
  onDismissOrder, 
  onDismissAll 
}: OrderNotificationPopupProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Initialize audio on component mount
  useEffect(() => {
    // Create audio context with beep sound
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    const createBeepSound = () => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    };

    const playBeepSequence = () => {
      if (!isOpen || orders.length === 0) return;
      
      createBeepSound();
      setTimeout(() => {
        if (isOpen && orders.length > 0) {
          createBeepSound();
        }
      }, 400);
    };

    if (isOpen && orders.length > 0) {
      setIsPlaying(true);
      playBeepSequence();
      
      // Continue playing beeps every 3 seconds until dismissed
      const interval = setInterval(() => {
        if (isOpen && orders.length > 0) {
          playBeepSequence();
        } else {
          clearInterval(interval);
          setIsPlaying(false);
        }
      }, 3000);

      return () => {
        clearInterval(interval);
        setIsPlaying(false);
      };
    }
  }, [isOpen, orders.length]);

  if (!isOpen || orders.length === 0) return null;

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `₹${numAmount.toFixed(2)}`;
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="w-full max-w-4xl max-h-[90vh] overflow-hidden bg-white rounded-lg shadow-2xl"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 10, -10, 0]
                  }}
                  transition={{ 
                    duration: 0.6,
                    repeat: Infinity,
                    repeatDelay: 2
                  }}
                  className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center"
                >
                  🔔
                </motion.div>
                <div>
                  <h2 className="text-2xl font-bold">
                    {orders.length === 1 ? 'New Order!' : `${orders.length} New Orders!`}
                  </h2>
                  <p className="text-orange-100">
                    {orders.length === 1 ? 'You have a new order waiting' : 'Multiple orders need your attention'}
                  </p>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex items-center space-x-3">
                {orders.length > 1 && (
                  <Button
                    onClick={onDismissAll}
                    className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white border border-white border-opacity-30"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    OK All ({orders.length})
                  </Button>
                )}
                
                {/* Sound indicator */}
                {isPlaying && (
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="flex items-center space-x-2 text-white text-sm"
                  >
                    <div className="w-2 h-2 bg-white rounded-full" />
                    <span>Sound Alert</span>
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* Orders List */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            <div className="space-y-4">
              {orders.map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-l-4 border-l-orange-500 shadow-md">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                            Order #{order.order_number || order.id}
                          </Badge>
                          <Badge variant="outline" className="text-gray-600">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatTime(order.created_at)}
                          </Badge>
                        </div>
                        
                        <Button
                          onClick={() => onDismissOrder(order.id.toString())}
                          className="bg-green-600 hover:bg-green-700 text-white"
                          size="sm"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          OK
                        </Button>
                      </div>
                    </CardHeader>
                    
                    <CardContent>
                      {/* Customer Info */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-gray-500" />
                          <div>
                            <p className="font-medium text-gray-900">{order.customer_name}</p>
                            {order.customer_phone && (
                              <p className="text-sm text-gray-600">{order.customer_phone}</p>
                            )}
                          </div>
                        </div>
                        
                        {order.table_number && (
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4 text-gray-500" />
                            <div>
                              <p className="font-medium text-gray-900">Table {order.table_number}</p>
                              <p className="text-sm text-gray-600">Dine-in</p>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2">
                          <DollarSign className="w-4 h-4 text-gray-500" />
                          <div>
                            <p className="font-medium text-gray-900">{formatCurrency(order.total_amount)}</p>
                            <p className="text-sm text-gray-600">Total Amount</p>
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      {order.items && order.items.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-900 mb-2">Order Items:</h4>
                          {order.items.map((item, itemIndex) => (
                            <div key={item.id || itemIndex} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                              <div className="flex-1">
                                <span className="font-medium">{item.name}</span>
                                {item.special_instructions && (
                                  <p className="text-sm text-orange-600 mt-1">
                                    Note: {item.special_instructions}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <span className="font-medium">x{item.quantity}</span>
                                <p className="text-sm text-gray-600">{item.price}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {/* Fallback if no items data available */}
                      {(!order.items || order.items.length === 0) && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-900 mb-2">Order Details:</h4>
                          <div className="p-3 bg-gray-50 rounded">
                            <p className="text-gray-600">Order items details will be loaded...</p>
                          </div>
                        </div>
                      )}

                      {/* Special Instructions */}
                      {(order.special_instructions || order.notes) && (
                        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                          <h5 className="font-medium text-yellow-800 mb-1">Special Instructions:</h5>
                          <p className="text-yellow-700 text-sm">{order.special_instructions || order.notes}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Sound alerts will continue until all orders are acknowledged
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {orders.length} order{orders.length !== 1 ? 's' : ''} pending
                </span>
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}