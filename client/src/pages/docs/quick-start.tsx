import { motion } from "framer-motion";
import { CheckCircle, ArrowRight, QrCode, Menu, Users } from "lucide-react";

export default function QuickStart() {
  const steps = [
    {
      icon: <Users className="w-8 h-8" />,
      title: "Create Your Account",
      description: "Sign up for EatNSay and verify your restaurant details",
      time: "2 minutes",
      details: [
        "Visit the registration page",
        "Enter your restaurant information",
        "Verify your phone number",
        "Choose your subscription plan"
      ]
    },
    {
      icon: <Menu className="w-8 h-8" />,
      title: "Set Up Your Menu",
      description: "Add your menu categories and items with descriptions and prices",
      time: "10 minutes",
      details: [
        "Create menu categories (Appetizers, Main Course, etc.)",
        "Add menu items with names, descriptions, and prices",
        "Upload high-quality images for your dishes",
        "Set availability and special offers"
      ]
    },
    {
      icon: <QrCode className="w-8 h-8" />,
      title: "Generate QR Codes",
      description: "Create QR codes for your tables and start accepting orders",
      time: "3 minutes",
      details: [
        "Generate QR codes for each table",
        "Download and print QR code stickers",
        "Place QR codes on tables or displays",
        "Test the customer experience"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Quick Start Guide</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get your restaurant up and running with EatNSay in just 15 minutes
          </p>
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-8 mb-12 text-white"
        >
          <h2 className="text-2xl font-semibold mb-4">What You'll Accomplish</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">15</div>
              <div className="text-blue-100">Minutes Total</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">3</div>
              <div className="text-blue-100">Simple Steps</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">∞</div>
              <div className="text-blue-100">Orders Ready</div>
            </div>
          </div>
        </motion.div>

        {/* Steps */}
        <div className="space-y-8 mb-12">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="bg-white rounded-lg shadow-sm p-8"
            >
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                    {step.icon}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-semibold text-gray-900">
                      Step {index + 1}: {step.title}
                    </h3>
                    <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                      {step.time}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-6">{step.description}</p>
                  <ul className="space-y-2">
                    {step.details.map((detail, detailIndex) => (
                      <li key={detailIndex} className="flex items-center text-gray-700">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Best Practices */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Quick Start Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Menu Setup</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Use clear, appetizing item names</li>
                <li>• Include detailed descriptions</li>
                <li>• Add high-quality food images</li>
                <li>• Set accurate pricing</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">QR Code Placement</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Place at eye level on tables</li>
                <li>• Ensure good lighting for scanning</li>
                <li>• Include brief instructions</li>
                <li>• Test from customer perspective</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Next Steps */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg shadow-lg p-8 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Ready to Get Started?</h2>
          <p className="text-green-100 mb-6">
            Your restaurant is just 15 minutes away from accepting digital orders
          </p>
          <button 
            onClick={() => window.location.href = '/register-hotel'}
            className="bg-white text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center"
          >
            Start Setup Now
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}