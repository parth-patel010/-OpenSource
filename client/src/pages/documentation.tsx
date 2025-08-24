import { motion } from "framer-motion";
import { Book, Code, Settings, Users, Zap, Shield, Search, ArrowRight } from "lucide-react";
import { useState } from "react";

export default function Documentation() {
  const [searchTerm, setSearchTerm] = useState("");

  const documentationSections = [
    {
      category: "Getting Started",
      icon: <Zap className="w-6 h-6" />,
      articles: [
        { title: "Quick Start Guide", description: "Get up and running with EatNSay in 5 minutes", level: "Beginner" },
        { title: "Setting Up Your First Restaurant", description: "Complete walkthrough of restaurant setup", level: "Beginner" },
        { title: "Creating Digital Menus", description: "How to create and customize your digital menus", level: "Beginner" },
        { title: "QR Code Generation", description: "Generate and manage QR codes for your restaurant", level: "Beginner" }
      ]
    },
    {
      category: "Menu Management",
      icon: <Book className="w-6 h-6" />,
      articles: [
        { title: "Menu Categories", description: "Organize your menu with categories and subcategories", level: "Intermediate" },
        { title: "Adding Menu Items", description: "Add, edit, and manage individual menu items", level: "Beginner" },
        { title: "Image Upload & Management", description: "Best practices for menu item images", level: "Intermediate" },
        { title: "Pricing and Availability", description: "Manage pricing and item availability in real-time", level: "Intermediate" }
      ]
    },
    {
      category: "Order Management",
      icon: <Settings className="w-6 h-6" />,
      articles: [
        { title: "Order Processing", description: "Handle incoming orders efficiently", level: "Intermediate" },
        { title: "Real-time Notifications", description: "Set up and manage real-time order notifications", level: "Advanced" },
        { title: "Order Status Updates", description: "Update order status and communicate with customers", level: "Beginner" },
        { title: "Payment Processing", description: "Configure payment methods and processing", level: "Advanced" }
      ]
    },
    {
      category: "Customization",
      icon: <Users className="w-6 h-6" />,
      articles: [
        { title: "Theme Customization", description: "Customize the look and feel of your digital menu", level: "Intermediate" },
        { title: "Branding Options", description: "Add your logo and brand colors", level: "Beginner" },
        { title: "Template Selection", description: "Choose from professionally designed templates", level: "Beginner" },
        { title: "Advanced Styling", description: "Custom CSS and advanced styling options", level: "Advanced" }
      ]
    },
    {
      category: "API Integration",
      icon: <Code className="w-6 h-6" />,
      articles: [
        { title: "API Overview", description: "Introduction to EatNSay API capabilities", level: "Advanced" },
        { title: "Authentication", description: "API authentication and security", level: "Advanced" },
        { title: "Webhooks", description: "Set up webhooks for real-time data sync", level: "Advanced" },
        { title: "SDK Documentation", description: "Use our SDKs for popular programming languages", level: "Advanced" }
      ]
    },
    {
      category: "Security & Privacy",
      icon: <Shield className="w-6 h-6" />,
      articles: [
        { title: "Data Protection", description: "How we protect your restaurant and customer data", level: "Beginner" },
        { title: "GDPR Compliance", description: "GDPR compliance features and settings", level: "Intermediate" },
        { title: "Security Best Practices", description: "Recommended security practices for your account", level: "Intermediate" },
        { title: "Privacy Settings", description: "Configure privacy settings for your restaurant", level: "Beginner" }
      ]
    }
  ];

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Beginner":
        return "bg-green-100 text-green-700";
      case "Intermediate":
        return "bg-yellow-100 text-yellow-700";
      case "Advanced":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const filteredSections = documentationSections.map(section => ({
    ...section,
    articles: section.articles.filter(article =>
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(section => section.articles.length > 0);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Documentation</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Complete guides and references to help you make the most of EatNSay
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-2xl mx-auto mb-12"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search documentation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </motion.div>

        {/* Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <Zap className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-2">Quick Start</h3>
            <p className="text-blue-100 text-sm mb-4">Get started with EatNSay in minutes</p>
            <button 
              onClick={() => window.location.href = '/docs/quick-start'}
              className="text-white hover:text-blue-100 flex items-center text-sm font-medium"
            >
              Start Guide <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
          
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
            <Code className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-2">API Reference</h3>
            <p className="text-green-100 text-sm mb-4">Complete API documentation</p>
            <button 
              onClick={() => window.location.href = '/docs/api-integration'}
              className="text-white hover:text-green-100 flex items-center text-sm font-medium"
            >
              View API <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
          
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white">
            <Users className="w-8 h-8 mb-3" />
            <h3 className="text-lg font-semibold mb-2">Support</h3>
            <p className="text-purple-100 text-sm mb-4">Get help from our team</p>
            <button 
              onClick={() => window.location.href = '/contact-us'}
              className="text-white hover:text-purple-100 flex items-center text-sm font-medium"
            >
              Contact Us <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </motion.div>

        {/* Documentation Sections */}
        <div className="space-y-8">
          {filteredSections.map((section, sectionIndex) => (
            <motion.div
              key={sectionIndex}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: sectionIndex * 0.1 }}
              className="bg-white rounded-lg shadow-sm p-8"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="text-blue-600">
                  {section.icon}
                </div>
                <h2 className="text-2xl font-semibold text-gray-900">{section.category}</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.articles.map((article, articleIndex) => (
                  <motion.div
                    key={articleIndex}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: articleIndex * 0.05 }}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => {
                      const routeMap: { [key: string]: string } = {
                        "Quick Start Guide": "/docs/quick-start",
                        "Setting Up Your First Restaurant": "/docs/quick-start",
                        "Creating Digital Menus": "/docs/menu-management",
                        "QR Code Generation": "/docs/quick-start",
                        "Menu Categories": "/docs/menu-management",
                        "Adding Menu Items": "/docs/menu-management",
                        "Image Upload & Management": "/docs/menu-management",
                        "Pricing and Availability": "/docs/menu-management",
                        "Order Processing": "/docs/order-management",
                        "Real-time Notifications": "/docs/order-management",
                        "Order Status Updates": "/docs/order-management",
                        "Payment Processing": "/docs/order-management",
                        "Theme Customization": "/docs/customization",
                        "Branding Options": "/docs/customization",
                        "Template Selection": "/docs/customization",
                        "Advanced Styling": "/docs/customization",
                        "API Overview": "/docs/api-integration",
                        "Authentication": "/docs/api-integration",
                        "Webhooks": "/docs/api-integration",
                        "SDK Documentation": "/docs/api-integration",
                        "Data Protection": "/docs/security-privacy",
                        "GDPR Compliance": "/docs/security-privacy",
                        "Security Best Practices": "/docs/security-privacy",
                        "Privacy Settings": "/docs/security-privacy"
                      };
                      const route = routeMap[article.title];
                      if (route) {
                        window.location.href = route;
                      }
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 flex-1">{article.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(article.level)}`}>
                        {article.level}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-3">{article.description}</p>
                    <div className="flex items-center text-blue-600 text-sm font-medium">
                      Read More <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* No Results */}
        {searchTerm && filteredSections.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="text-center py-12"
          >
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
            <p className="text-gray-600">Try adjusting your search terms or browse the categories above.</p>
          </motion.div>
        )}

        {/* Help Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 mt-16 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Need More Help?</h2>
          <p className="text-blue-100 mb-6">
            Can't find what you're looking for? Our support team is here to help
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => window.location.href = '/contact-us'}
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Contact Support
            </button>
            <button 
              onClick={() => window.location.href = '/help-center'}
              className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Visit Help Center
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}