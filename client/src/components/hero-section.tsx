import { motion } from "framer-motion";
import { Check, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import AnimatedQRCode from "@/components/animated-qr-code";
import { useState } from "react";
import { useLocation } from "wouter";

export default function HeroSection() {
  const [, setLocation] = useLocation();
  const [showVideoModal, setShowVideoModal] = useState(false);

  const handleContactClick = () => {
    setLocation("/contact-us");
  };

  const handleWatchDemo = () => {
    setShowVideoModal(true);
  };

  return (
    <section className="pt-32 pb-20 bg-gradient-to-br from-white via-[var(--bg-light)] to-blue-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            className="space-y-8"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="space-y-6">
              <motion.h1 
                className="text-5xl lg:text-6xl font-bold text-[var(--text-primary)] leading-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <span className="block">Scan Karo.</span>
                <span className="block text-[var(--primary-blue)]">Order Karo.
</span>
                <span className="block">Enjoy Karo.</span>
              </motion.h1>
              <motion.p 
                className="text-xl text-gray-600 leading-relaxed max-w-md"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                Transform your restaurant experience with contactless QR menus. No apps required, instant updates, completely hygienic.
              </motion.p>
            </div>

            <motion.div 
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <Button 
                size="lg"
                className="gradient-bg text-white px-8 py-4 text-lg font-semibold hover:shadow-xl transition-all duration-300 transform hover:scale-105 pulse-glow"
                onClick={handleContactClick}
              >
                Contact Us Today
              </Button>
              <Button 
                variant="outline"
                size="lg"
                className="border-2 border-[var(--primary-blue)] text-[var(--primary-blue)] px-8 py-4 text-lg font-semibold hover:bg-[var(--primary-blue)] hover:text-white transition-all duration-300"
                onClick={handleWatchDemo}
              >
                <Play className="w-5 h-5 mr-2" />
                Watch Demo
              </Button>
            </motion.div>

            <motion.div 
              className="flex items-center space-x-6 text-sm text-gray-500"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              {[
                "Easy Setup",
                "Dedicated Support", 
                "Instant Updates"
              ].map((feature, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>{feature}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div 
            className="flex justify-center lg:justify-end"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <AnimatedQRCode />
          </motion.div>
        </div>
      </div>
      
      {/* Video Modal */}
      {showVideoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="relative bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <button
              onClick={() => setShowVideoModal(false)}
              className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 text-white rounded-full p-2 hover:bg-opacity-75 transition-all"
            >
              <X className="w-6 h-6" />
            </button>
            <video
              controls
              autoPlay
              className="w-full h-auto"
              style={{ maxHeight: '80vh' }}
            >
              <source src="/WhatsApp Video 2025-08-11 at 13.11.30_49ebca96.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}
    </section>
  );
}
