import { motion } from "framer-motion";
import { Bell, Clock, CheckCircle, XCircle, AlertTriangle, RefreshCw } from "lucide-react";

export default function OrderManagement() {
  const orderStates = [
    {
      status: "pending",
      icon: <Clock className="w-6 h-6" />,
      title: "Pending",
      description: "Order received, awaiting confirmation",
      color: "text-yellow-600 bg-yellow-100",
      actions: ["Accept Order", "Reject Order", "Contact Customer"]
    },
    {
      status: "confirmed",
      icon: <CheckCircle className="w-6 h-6" />,
      title: "Confirmed",
      description: "Order accepted and being prepared",
      color: "text-blue-600 bg-blue-100",
      actions: ["Update to Preparing", "Add Special Instructions", "Modify Items"]
    },
    {
      status: "preparing",
      icon: <RefreshCw className="w-6 h-6" />,
      title: "Preparing",
      description: "Kitchen is preparing the order",
      color: "text-orange-600 bg-orange-100",
      actions: ["Mark as Ready", "Add Delay Notification", "Update ETA"]
    },
    {
      status: "ready",
      icon: <Bell className="w-6 h-6" />,
      title: "Ready",
      description: "Order is ready for pickup/delivery",
      color: "text-green-600 bg-green-100",
      actions: ["Mark as Completed", "Send Ready Notification", "Print Receipt"]
    },
    {
      status: "completed",
      icon: <CheckCircle className="w-6 h-6" />,
      title: "Completed",
      description: "Order has been delivered/picked up",
      color: "text-gray-600 bg-gray-100",
      actions: ["Request Feedback", "Archive Order", "Generate Report"]
    }
  ];

  const notificationTypes = [
    {
      icon: <Bell className="w-6 h-6 text-blue-600" />,
      title: "New Order Alert",
      description: "Instant notification when customers place orders",
      features: ["Audio notification", "Desktop popup", "Email alert", "SMS option"]
    },
    {
      icon: <AlertTriangle className="w-6 h-6 text-orange-600" />,
      title: "Kitchen Alerts",
      description: "Notifications for kitchen staff and order updates",
      features: ["Preparation reminders", "Delay warnings", "Ready notifications", "Special requests"]
    },
    {
      icon: <CheckCircle className="w-6 h-6 text-green-600" />,
      title: "Customer Updates",
      description: "Automatic updates sent to customers",
      features: ["Order confirmation", "Preparation status", "Ready notification", "Completion message"]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Order Management</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Efficiently manage orders from placement to completion with real-time tracking
          </p>
        </motion.div>

        {/* Order Flow Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Order Lifecycle</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {orderStates.map((state, index) => (
              <div key={index} className="text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${state.color}`}>
                  {state.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{state.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{state.description}</p>
                <div className="space-y-1">
                  {state.actions.map((action, actionIndex) => (
                    <div key={actionIndex} className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                      {action}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Real-time Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Real-time Notifications</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {notificationTypes.map((notification, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-6">
                <div className="flex items-center space-x-3 mb-4">
                  {notification.icon}
                  <h3 className="text-lg font-semibold text-gray-900">{notification.title}</h3>
                </div>
                <p className="text-gray-600 mb-4">{notification.description}</p>
                <ul className="space-y-2">
                  {notification.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Order Management Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Dashboard Features</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Overview</h3>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  Real-time order queue with status indicators
                </li>
                <li className="flex items-center text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  Filter orders by status, date, or table number
                </li>
                <li className="flex items-center text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  Quick action buttons for status updates
                </li>
                <li className="flex items-center text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  Order details with customer information
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Analytics & Reports</h3>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  Daily, weekly, and monthly order reports
                </li>
                <li className="flex items-center text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  Popular items and category performance
                </li>
                <li className="flex items-center text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  Average order processing times
                </li>
                <li className="flex items-center text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                  Revenue tracking and profit analysis
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Best Practices */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Order Management Best Practices</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Times</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Acknowledge new orders within 2 minutes</li>
                <li>• Update order status every 10-15 minutes</li>
                <li>• Notify customers of any delays immediately</li>
                <li>• Send ready notifications as soon as order is complete</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Communication</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Use clear, friendly language in notifications</li>
                <li>• Provide accurate estimated wait times</li>
                <li>• Proactively communicate delays or issues</li>
                <li>• Thank customers and request feedback</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Control</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Double-check orders before marking as ready</li>
                <li>• Verify special instructions are followed</li>
                <li>• Ensure all items are included and correct</li>
                <li>• Monitor order accuracy and customer feedback</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Staff Training</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Train all staff on the order management system</li>
                <li>• Establish clear protocols for order handling</li>
                <li>• Assign specific roles for different order stages</li>
                <li>• Regular training updates on new features</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Troubleshooting */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Common Issues & Solutions</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Notifications not working</h3>
              <p className="text-gray-700 mb-2">Check browser notification permissions and ensure audio is enabled.</p>
              <div className="bg-gray-100 rounded p-3 text-sm text-gray-600">
                <strong>Solution:</strong> Go to browser settings → Notifications → Allow for EatNSay
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Orders not updating in real-time</h3>
              <p className="text-gray-700 mb-2">Network connectivity issues may cause delays in order updates.</p>
              <div className="bg-gray-100 rounded p-3 text-sm text-gray-600">
                <strong>Solution:</strong> Refresh the page or check your internet connection
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Cannot change order status</h3>
              <p className="text-gray-700 mb-2">User permissions or system locks may prevent status changes.</p>
              <div className="bg-gray-100 rounded p-3 text-sm text-gray-600">
                <strong>Solution:</strong> Ensure you have manager permissions or contact support
              </div>
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.1 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Streamline Your Order Management</h2>
          <p className="text-blue-100 mb-6">
            Start managing orders efficiently with real-time tracking and notifications
          </p>
          <button 
            onClick={() => window.location.href = '/register-hotel'}
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Get Started Today
          </button>
        </motion.div>
      </div>
    </div>
  );
}