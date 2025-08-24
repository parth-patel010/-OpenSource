import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, MessageSquare, TrendingUp, Users, Calendar } from "lucide-react";
import { motion } from "framer-motion";

interface FeedbackItem {
  id: number;
  order_id: number;
  hotel_id: number;
  customer_name?: string;
  customer_phone?: string;
  rating: number;
  feedback_text?: string;
  order_items_feedback?: string;
  created_at: string;
  order_customer_name?: string;
  order_customer_phone?: string;
  total_amount: number;
  order_date: string;
  order_status: string;
}

interface FeedbackStats {
  total_feedback: number;
  average_rating: number;
  five_star: number;
  four_star: number;
  three_star: number;
  two_star: number;
  one_star: number;
}

export function HotelFeedback() {
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem[]>([]);

  // Fetch feedback data
  const { data: feedback = [], isLoading: feedbackLoading } = useQuery({
    queryKey: ['/api/hotel/feedback'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch feedback statistics
  const { data: stats, isLoading: statsLoading } = useQuery<FeedbackStats>({
    queryKey: ['/api/hotel/feedback/stats'],
    refetchInterval: 30000,
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return "text-green-600";
    if (rating >= 3) return "text-yellow-600";
    return "text-red-600";
  };

  const getRatingBadgeColor = (rating: number) => {
    if (rating >= 4) return "bg-green-100 text-green-800";
    if (rating >= 3) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  if (feedbackLoading || statsLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customer Feedback</h1>
        <p className="text-muted-foreground">Manage and view customer reviews and ratings</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Reviews</p>
                <p className="text-2xl font-bold">{stats?.total_feedback || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Average Rating</p>
                <div className="flex items-center space-x-1">
                  <p className="text-2xl font-bold">{stats?.average_rating ? Number(stats.average_rating).toFixed(1) : '0.0'}</p>
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">5 Star Reviews</p>
                <p className="text-2xl font-bold">{stats?.five_star || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Happy Customers</p>
                <p className="text-2xl font-bold">{((stats?.five_star || 0) + (stats?.four_star || 0))}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rating Distribution */}
      {stats && stats.total_feedback > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="w-5 h-5" />
              <span>Rating Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = stats[`${rating === 1 ? 'one' : rating === 2 ? 'two' : rating === 3 ? 'three' : rating === 4 ? 'four' : 'five'}_star` as keyof FeedbackStats] as number;
                const percentage = stats.total_feedback > 0 ? (count / stats.total_feedback) * 100 : 0;
                
                return (
                  <div key={rating} className="flex items-center space-x-3">
                    <div className="flex items-center space-x-1 w-16">
                      <span className="text-sm font-medium">{rating}</span>
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.5, delay: (5 - rating) * 0.1 }}
                        className="bg-yellow-400 h-2 rounded-full"
                      />
                    </div>
                    <span className="text-sm text-muted-foreground w-12">{count}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feedback List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          {feedback.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">No feedback yet</h3>
              <p className="text-sm text-muted-foreground">
                Customer feedback will appear here once orders are delivered and rated.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {feedback.map((item: FeedbackItem, index: number) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium">{item.customer_name || item.order_customer_name || 'Anonymous'}</h4>
                        <Badge variant="outline" className="text-xs">
                          Order #{item.order_id}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-1 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= item.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                        <Badge className={`ml-2 ${getRatingBadgeColor(item.rating)}`}>
                          {item.rating} Star{item.rating !== 1 ? 's' : ''}
                        </Badge>
                      </div>
                    </div>

                    <div className="text-right text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(item.created_at)}</span>
                      </div>
                      <div className="mt-1">
                        Order Total: <span className="font-medium text-green-600">₹{item.total_amount}</span>
                      </div>
                    </div>
                  </div>

                  {item.feedback_text && (
                    <div className="bg-muted/50 rounded-md p-3">
                      <p className="text-sm">{item.feedback_text}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3 pt-3 border-t">
                    <div className="text-xs text-muted-foreground">
                      Order placed: {formatDate(item.order_date)}
                    </div>
                    <Badge variant={item.order_status === 'delivered' ? 'default' : 'secondary'}>
                      {item.order_status}
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}