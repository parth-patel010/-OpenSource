import { motion } from "framer-motion";
import { Code, Key, Shield, Zap, ExternalLink, Copy } from "lucide-react";
import { useState } from "react";

export default function API() {
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);

  const copyToClipboard = (text: string, endpoint: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEndpoint(endpoint);
    setTimeout(() => setCopiedEndpoint(null), 2000);
  };

  const endpoints = [
    {
      method: "GET",
      path: "/api/hotels",
      description: "Retrieve all hotels",
      response: "List of hotel objects with basic information"
    },
    {
      method: "GET",
      path: "/api/hotels/{id}",
      description: "Get specific hotel details",
      response: "Detailed hotel object including menu categories and items"
    },
    {
      method: "POST",
      path: "/api/hotels",
      description: "Create a new hotel",
      response: "Created hotel object with generated ID"
    },
    {
      method: "GET",
      path: "/api/hotels/{id}/menu",
      description: "Get hotel's complete menu",
      response: "Menu structure with categories and items"
    },
    {
      method: "POST",
      path: "/api/orders",
      description: "Place a new order",
      response: "Order confirmation with order ID and status"
    },
    {
      method: "GET",
      path: "/api/orders/{id}",
      description: "Get order details",
      response: "Complete order information including items and status"
    }
  ];

  const features = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Secure Authentication",
      description: "API key-based authentication with role-based access control"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "High Performance",
      description: "Optimized endpoints with fast response times and caching"
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: "RESTful Design",
      description: "Clean, intuitive REST API following industry best practices"
    },
    {
      icon: <Key className="w-8 h-8" />,
      title: "Rate Limiting",
      description: "Built-in rate limiting to ensure fair usage and stability"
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
          <h1 className="text-4xl font-bold text-gray-900 mb-4">EatNSay API</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Powerful REST API to integrate EatNSay's digital menu solutions into your applications
          </p>
        </motion.div>

        {/* API Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-lg p-6 text-center shadow-sm"
            >
              <div className="flex justify-center mb-4 text-blue-600">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600 text-sm">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Getting Started */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Getting Started</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">1. Authentication</h3>
              <p className="text-gray-600 mb-4">
                All API requests require authentication using your API key. Include it in the request headers:
              </p>
              <div className="bg-gray-900 rounded-lg p-4 relative">
                <button
                  onClick={() => copyToClipboard('Authorization: Bearer YOUR_API_KEY', 'auth')}
                  className="absolute top-2 right-2 text-gray-400 hover:text-white"
                >
                  {copiedEndpoint === 'auth' ? '✓' : <Copy className="w-4 h-4" />}
                </button>
                <code className="text-green-400 text-sm">Authorization: Bearer YOUR_API_KEY</code>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">2. Base URL</h3>
              <p className="text-gray-600 mb-4">
                All API endpoints are relative to the base URL:
              </p>
              <div className="bg-gray-900 rounded-lg p-4 relative">
                <button
                  onClick={() => copyToClipboard('https://api.eatnsay.com/v1', 'base')}
                  className="absolute top-2 right-2 text-gray-400 hover:text-white"
                >
                  {copiedEndpoint === 'base' ? '✓' : <Copy className="w-4 h-4" />}
                </button>
                <code className="text-blue-400 text-sm">https://api.eatnsay.com/v1</code>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">3. Response Format</h3>
              <p className="text-gray-600 mb-4">
                All responses are returned in JSON format with consistent structure:
              </p>
              <div className="bg-gray-900 rounded-lg p-4">
                <pre className="text-sm text-gray-300">
{`{
  "success": true,
  "data": { ... },
  "message": "Success",
  "timestamp": "2025-01-15T10:30:00Z"
}`}
                </pre>
              </div>
            </div>
          </div>
        </motion.div>

        {/* API Endpoints */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">API Endpoints</h2>
          
          <div className="space-y-4">
            {endpoints.map((endpoint, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded text-sm font-medium ${
                      endpoint.method === 'GET' 
                        ? 'bg-green-100 text-green-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {endpoint.method}
                    </span>
                    <code className="text-gray-800 font-mono">{endpoint.path}</code>
                  </div>
                  <button
                    onClick={() => copyToClipboard(endpoint.path, endpoint.path)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {copiedEndpoint === endpoint.path ? '✓' : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-gray-600 text-sm mb-2">{endpoint.description}</p>
                <p className="text-gray-500 text-xs"><strong>Response:</strong> {endpoint.response}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Rate Limits */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Rate Limits</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <h3 className="text-2xl font-bold text-blue-600 mb-2">1,000</h3>
              <p className="text-gray-600 text-sm">Requests per hour</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <h3 className="text-2xl font-bold text-blue-600 mb-2">100</h3>
              <p className="text-gray-600 text-sm">Requests per minute</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <h3 className="text-2xl font-bold text-blue-600 mb-2">10MB</h3>
              <p className="text-gray-600 text-sm">Maximum request size</p>
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Ready to Get Started?</h2>
          <p className="text-blue-100 mb-6">
            Get your API key and start integrating EatNSay into your applications today
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => window.location.href = '/register-hotel'}
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Get API Key
            </button>
            <button className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
              View Documentation
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}