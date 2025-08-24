import { motion } from "framer-motion";
import { Plus, Edit, Image, DollarSign, Clock, CheckCircle } from "lucide-react";

export default function MenuManagement() {
  const features = [
    {
      icon: <Plus className="w-8 h-8" />,
      title: "Category Management",
      description: "Organize your menu with custom categories",
      details: [
        "Create unlimited menu categories",
        "Drag and drop to reorder categories", 
        "Set category visibility and availability",
        "Add category descriptions and images"
      ]
    },
    {
      icon: <Edit className="w-8 h-8" />,
      title: "Item Management",
      description: "Add and edit menu items with full control",
      details: [
        "Rich text descriptions with formatting",
        "Multiple pricing options (regular, large, etc.)",
        "Ingredient lists and allergen information",
        "Customization options and add-ons"
      ]
    },
    {
      icon: <Image className="w-8 h-8" />,
      title: "Image Upload",
      description: "Showcase your dishes with high-quality images",
      details: [
        "Support for JPG, PNG, and WebP formats",
        "Automatic image optimization and resizing",
        "Multiple images per menu item",
        "Bulk image upload capabilities"
      ]
    },
    {
      icon: <DollarSign className="w-8 h-8" />,
      title: "Pricing Control",
      description: "Flexible pricing and special offers",
      details: [
        "Set regular and discounted prices",
        "Time-based pricing (happy hour, etc.)",
        "Quantity-based discounts",
        "Special offers and promotions"
      ]
    }
  ];

  const bestPractices = [
    {
      title: "Menu Structure",
      tips: [
        "Start with appetizers, move to mains, end with desserts",
        "Group similar items together (all pasta dishes, all grilled items)",
        "Limit categories to 8-10 for easy navigation",
        "Use descriptive category names customers understand"
      ]
    },
    {
      title: "Item Descriptions",
      tips: [
        "Keep descriptions concise but informative (2-3 lines max)",
        "Highlight key ingredients and cooking methods",
        "Mention dietary information (vegetarian, gluten-free, etc.)",
        "Use appetizing adjectives that create desire"
      ]
    },
    {
      title: "Photography",
      tips: [
        "Use natural lighting whenever possible",
        "Show the actual portion size customers will receive",
        "Include garnishes and sides as they're served",
        "Maintain consistent style across all photos"
      ]
    },
    {
      title: "Pricing Strategy",
      tips: [
        "Research competitor pricing in your area",
        "Consider your target profit margins",
        "Price items ending in .95 or .99 for psychological appeal",
        "Highlight your signature or high-margin dishes"
      ]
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
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Menu Management</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Complete guide to creating and managing your digital menu
          </p>
        </motion.div>

        {/* Core Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm p-8"
            >
              <div className="flex items-center space-x-4 mb-6">
                <div className="text-blue-600">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              </div>
              <ul className="space-y-2">
                {feature.details.map((detail, detailIndex) => (
                  <li key={detailIndex} className="flex items-center text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-3" />
                    {detail}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Step by Step Guide */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Step-by-Step Menu Setup</h2>
          
          <div className="space-y-8">
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">1</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Create Menu Categories</h3>
                <p className="text-gray-600 mb-3">Start by organizing your menu into logical categories that make sense to customers.</p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <code className="text-sm text-gray-800">
                    Example categories: Appetizers, Soups & Salads, Main Course, Desserts, Beverages
                  </code>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">2</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Add Menu Items</h3>
                <p className="text-gray-600 mb-3">For each category, add individual menu items with detailed information.</p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <code className="text-sm text-gray-800">
                    Include: Item name, description, price, dietary info, customization options
                  </code>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">3</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Images</h3>
                <p className="text-gray-600 mb-3">Add high-quality photos to make your dishes more appealing.</p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <code className="text-sm text-gray-800">
                    Tip: Images should be at least 800x600 pixels for best quality
                  </code>
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">4</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Set Availability</h3>
                <p className="text-gray-600 mb-3">Configure which items are available and when.</p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <code className="text-sm text-gray-800">
                    Options: Always available, time-based, manually controlled
                  </code>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Best Practices */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Best Practices</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {bestPractices.map((practice, index) => (
              <div key={index}>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">{practice.title}</h3>
                <ul className="space-y-2">
                  {practice.tips.map((tip, tipIndex) => (
                    <li key={tipIndex} className="flex items-start text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-3 mt-0.5" />
                      <span className="text-sm">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Common Issues */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Common Issues & Solutions</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Images not uploading</h3>
              <p className="text-gray-700 text-sm">Ensure images are under 5MB and in JPG, PNG, or WebP format. Try refreshing the page if uploads fail.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Items not showing on menu</h3>
              <p className="text-gray-700 text-sm">Check that items are set as "available" and the category is visible to customers.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Price changes not reflecting</h3>
              <p className="text-gray-700 text-sm">Price updates are instant. If customers see old prices, ask them to refresh their browser.</p>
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
          <h2 className="text-2xl font-semibold mb-4">Ready to Build Your Menu?</h2>
          <p className="text-blue-100 mb-6">
            Start creating your digital menu today and see immediate results
          </p>
          <button 
            onClick={() => window.location.href = '/register-hotel'}
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Get Started Now
          </button>
        </motion.div>
      </div>
    </div>
  );
}