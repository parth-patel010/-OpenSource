import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import PhoneMockup from "@/components/phone-mockup";
import { useLocation } from "wouter";

export default function DemoSection() {
  const [, setLocation] = useLocation();
  
  const steps = [
    { step: 1, text: "Customer opens phone camera", color: "bg-[var(--primary-blue)]" },
    { step: 2, text: "Points at QR code on table", color: "bg-[var(--accent-blue)]" },
    { step: 3, text: "Menu opens instantly in browser", color: "bg-green-500" }
  ];

  const handleDemoClick = () => {
    setLocation('/admin');
  };

  return (
    <section id="demo" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            className="space-y-8"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div>
              <h2 className="text-4xl font-bold text-[var(--text-primary)] mb-6">See It In Action</h2>
              <p className="text-xl text-gray-600 leading-relaxed mb-8">
                Watch how effortlessly your customers can access your menu. One scan, instant access, beautiful presentation.
              </p>
            </div>

            <motion.div 
              className="space-y-6"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
            >
              {steps.map((item, index) => (
                <motion.div
                  key={index}
                  className="flex items-center space-x-4"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <motion.div 
                    className={`w-8 h-8 ${item.color} rounded-full flex items-center justify-center`}
                    whileHover={{ scale: 1.1 }}
                  >
                    <span className="text-white text-sm font-bold">{item.step}</span>
                  </motion.div>
                  <p className="text-gray-700">{item.text}</p>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              viewport={{ once: true }}
            >
              <Button 
                size="lg"
                className="gradient-bg text-white px-8 py-4 font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                onClick={handleDemoClick}
              >
                Try Interactive Demo
              </Button>
            </motion.div>
          </motion.div>

          <motion.div 
            className="flex justify-center"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <PhoneMockup />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
