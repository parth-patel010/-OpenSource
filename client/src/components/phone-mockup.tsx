import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";

export default function PhoneMockup() {
  const menuItems = [
    { name: "Margherita Pizza", description: "Fresh mozzarella, tomato sauce, basil", price: "₹1,450" },
    { name: "Caesar Salad", description: "Crisp romaine, parmesan, croutons", price: "₹1,120" },
    { name: "Seafood Pasta", description: "Fresh linguine with mixed seafood", price: "₹1,920" }
  ];

  return (
    <div className="relative">
      <motion.div 
        className="w-72 h-96 bg-gray-900 rounded-3xl p-2 shadow-2xl"
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.3 }}
      >
        <div className="w-full h-full bg-white rounded-2xl overflow-hidden relative">
          {/* Phone Screen Content */}
          <div className="h-full flex flex-col">
            {/* Status Bar */}
            <div className="flex justify-between items-center px-4 py-2 text-xs">
              <span className="font-medium">9:41</span>
              <div className="flex space-x-1">
                <div className="w-4 h-2 bg-green-400 rounded-sm"></div>
                <div className="w-4 h-2 bg-green-400 rounded-sm"></div>
                <div className="w-4 h-2 bg-green-400 rounded-sm"></div>
              </div>
            </div>

            {/* Menu Header */}
            <motion.div 
              className="bg-[var(--primary-blue)] text-white p-4"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h3 className="font-bold text-lg">Bella Vista Restaurant</h3>
              <p className="text-sm opacity-90">Fine Italian Cuisine</p>
            </motion.div>

            {/* Menu Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {menuItems.map((item, index) => (
                <motion.div
                  key={index}
                  className="border-b border-gray-100 pb-3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">{item.name}</h4>
                      <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                    </div>
                    <span className="text-[var(--primary-blue)] font-bold text-sm">{item.price}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Scanning animation overlay */}
          <motion.div 
            className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300"
            whileHover={{ opacity: 1 }}
          >
            <div className="text-white text-center">
              <motion.div 
                className="w-16 h-16 border-2 border-white rounded-lg mx-auto mb-2"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <p className="text-sm">Tap to scan QR</p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Floating scan indicator */}
      <motion.div 
        className="absolute -top-4 -left-4 bg-green-500 text-white p-2 rounded-full shadow-lg"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <CheckCircle className="w-5 h-5" />
      </motion.div>
    </div>
  );
}
