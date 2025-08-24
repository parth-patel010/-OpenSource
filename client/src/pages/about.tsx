import { motion } from "framer-motion";
import { MapPin, User, Calendar } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">About EatNSay</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Transforming the restaurant industry with innovative digital menu solutions
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white rounded-lg shadow-sm p-8"
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Our Story</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              EatNSay was founded with a vision to revolutionize how restaurants and hotels 
              interact with their customers. We recognized the need for contactless, efficient, 
              and user-friendly digital menu solutions that would enhance the dining experience 
              while streamlining restaurant operations.
            </p>
            <p className="text-gray-700 leading-relaxed mb-4">
              Our platform enables establishments to create professional digital menus 
              accessible via QR codes, eliminating the need for physical menus and app downloads. 
              We focus on providing production-ready, branded solutions that are both SEO-optimized 
              and feature-rich.
            </p>
            <p className="text-gray-700 leading-relaxed">
              From order management to template customization, EatNSay offers comprehensive 
              tools that help restaurants boost their business in the digital age.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-white rounded-lg shadow-sm p-8"
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Company Information</h2>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-3">
                <MapPin className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Location</h3>
                  <p className="text-gray-700">Navsari, Gujarat, India</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <User className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Founder</h3>
                  <p className="text-gray-700">Abhijit Chauhan</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Calendar className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Established</h3>
                  <p className="text-gray-700">2025</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white rounded-lg shadow-sm p-8"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">Our Mission</h2>
          <p className="text-lg text-gray-700 leading-relaxed text-center max-w-3xl mx-auto">
            To empower restaurants and hotels with cutting-edge digital solutions that enhance 
            customer experience, streamline operations, and drive business growth in the modern 
            hospitality industry.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 mt-12 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Ready to Transform Your Restaurant?</h2>
          <p className="text-blue-100 mb-6">
            Join hundreds of restaurants already using EatNSay to enhance their customer experience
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