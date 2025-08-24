import { motion } from "framer-motion";
import { CheckCircle, AlertCircle, XCircle, Clock, Activity, Server, Database, Globe } from "lucide-react";

export default function Status() {
  const currentStatus = "operational"; // operational, degraded, outage

  const services = [
    {
      name: "API Services",
      status: "operational",
      uptime: "99.99%",
      responseTime: "45ms",
      icon: <Server className="w-6 h-6" />
    },
    {
      name: "Database",
      status: "operational", 
      uptime: "99.98%",
      responseTime: "12ms",
      icon: <Database className="w-6 h-6" />
    },
    {
      name: "Web Application",
      status: "operational",
      uptime: "99.97%",
      responseTime: "280ms",
      icon: <Globe className="w-6 h-6" />
    },
    {
      name: "Authentication",
      status: "operational",
      uptime: "99.99%",
      responseTime: "89ms",
      icon: <CheckCircle className="w-6 h-6" />
    },
    {
      name: "File Upload",
      status: "operational",
      uptime: "99.95%",
      responseTime: "1.2s",
      icon: <Activity className="w-6 h-6" />
    },
    {
      name: "Real-time Notifications",
      status: "operational",
      uptime: "99.96%",
      responseTime: "150ms",
      icon: <CheckCircle className="w-6 h-6" />
    }
  ];

  const incidents = [
    {
      date: "January 14, 2025",
      title: "Scheduled Maintenance - Database Optimization",
      status: "resolved",
      duration: "30 minutes",
      description: "Performed routine database optimization to improve performance.",
      impact: "Low"
    },
    {
      date: "January 10, 2025", 
      title: "Brief API Slowdown",
      status: "resolved",
      duration: "15 minutes",
      description: "Experienced elevated response times due to increased traffic. Resolved by auto-scaling.",
      impact: "Medium"
    },
    {
      date: "January 8, 2025",
      title: "Deployment - New Features",
      status: "resolved", 
      duration: "5 minutes",
      description: "Deployed new real-time notification features with brief service interruption.",
      impact: "Low"
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "operational":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "degraded":
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case "outage":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "operational":
        return "text-green-600 bg-green-100";
      case "degraded":
        return "text-yellow-600 bg-yellow-100";
      case "outage":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">System Status</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Real-time status and uptime information for all EatNSay services
          </p>
        </motion.div>

        {/* Overall Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-8 text-center"
        >
          <div className="flex justify-center items-center mb-4">
            <CheckCircle className="w-12 h-12 text-green-500 mr-3" />
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">All Systems Operational</h2>
              <p className="text-gray-600">All services are running normally</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-green-600 mb-1">99.98%</h3>
              <p className="text-gray-600 text-sm">Overall Uptime</p>
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-blue-600 mb-1">156ms</h3>
              <p className="text-gray-600 text-sm">Avg Response Time</p>
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-purple-600 mb-1">0</h3>
              <p className="text-gray-600 text-sm">Active Incidents</p>
            </div>
          </div>
        </motion.div>

        {/* Service Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-8"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Service Status</h2>
          
          <div className="space-y-4">
            {services.map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="text-gray-600">
                    {service.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{service.name}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>Uptime: {service.uptime}</span>
                      <span>Response: {service.responseTime}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(service.status)}
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(service.status)}`}>
                    {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent Incidents */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-8"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Recent Incidents</h2>
          
          <div className="space-y-4">
            {incidents.map((incident, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <h3 className="font-semibold text-gray-900">{incident.title}</h3>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                        Resolved
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">{incident.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{incident.date}</span>
                      <span>Duration: {incident.duration}</span>
                      <span>Impact: {incident.impact}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Subscribe to Updates */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Stay Informed</h2>
          <p className="text-blue-100 mb-6">
            Subscribe to receive notifications about system status updates and maintenance windows
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 placeholder-gray-500"
            />
            <button className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Subscribe
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}