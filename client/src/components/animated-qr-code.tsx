import { motion } from "framer-motion";
import { Smartphone } from "lucide-react";

export default function AnimatedQRCode() {
  const qrPattern = [
    [1, 0, 1, 0, 0, 1, 0, 1],
    [0, 1, 0, 1, 0, 0, 1, 0],
    [1, 0, 1, 0, 0, 1, 0, 1],
    [0, 1, 0, 1, 0, 0, 1, 0],
    [0, 0, 0, 1, 0, 0, 0, 0],
    [1, 0, 1, 0, 0, 1, 0, 1],
    [0, 1, 0, 1, 0, 0, 1, 0],
    [1, 0, 1, 0, 0, 1, 0, 1]
  ];

  return (
    <div className="relative">
      <motion.div 
        className="bg-white rounded-2xl shadow-2xl p-8 float-animation"
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.3 }}
      >
        <div className="w-64 h-64 bg-gray-900 rounded-xl flex items-center justify-center relative overflow-hidden">
          {/* QR Code Pattern */}
          <div className="grid grid-cols-8 gap-1 w-48 h-48">
            {qrPattern.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <motion.div
                  key={`${rowIndex}-${colIndex}`}
                  className={`w-full h-full ${
                    cell === 1 
                      ? (rowIndex + colIndex) % 3 === 0 
                        ? "bg-[var(--primary-blue)]" 
                        : "bg-gray-900"
                      : "bg-white"
                  } ${
                    (rowIndex === 0 || rowIndex === 7) && (colIndex === 0 || colIndex === 7)
                      ? "rounded-sm"
                      : ""
                  }`}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ 
                    duration: 0.3, 
                    delay: (rowIndex + colIndex) * 0.05 
                  }}
                />
              ))
            )}
          </div>

          {/* Scanning line animation */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--primary-blue)]/20 to-transparent h-2"
            animate={{ y: ['-100%', '300%'] }}
            transition={{ 
              duration: 2, 
              repeat: Infinity, 
              ease: "linear" 
            }}
          />
        </div>
        <div className="text-center mt-4">
          <p className="text-sm text-gray-600 font-medium">Scan to view menu</p>
        </div>
      </motion.div>

      {/* Floating elements */}
      <motion.div 
        className="absolute -top-4 -right-4 bg-[var(--primary-blue)] text-white p-3 rounded-full shadow-lg"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <Smartphone className="w-6 h-6" />
      </motion.div>
    </div>
  );
}
