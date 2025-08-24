import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function CTASection() {
  const [, setLocation] = useLocation();
  
  const benefits = [
    "Professional setup",
    "No hidden fees", 
    "Flexible plans"
  ];

  const scrollToPricing = () => {
    const element = document.getElementById("pricing");
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="py-20 gradient-bg">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <motion.h2 
          className="text-4xl font-bold text-white mb-6"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          Ready to Transform Your Restaurant Experience?
        </motion.h2>
        <motion.p 
          className="text-xl text-white/90 mb-8 leading-relaxed"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          Join thousands of restaurants already delighting their guests with contactless menus. 
          Start your digital transformation today.
        </motion.p>

        <motion.div 
          className="flex flex-col sm:flex-row gap-4 justify-center mb-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
        >
          <Button 
            size="lg"
            className="bg-white text-[var(--primary-blue)] px-8 py-4 text-lg font-semibold hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 shadow-lg"
            onClick={() => setLocation("/register-hotel")}
          >
            Register Hotel Now
          </Button>
          <Button 
            variant="outline"
            size="lg"
            className="border-2 border-white !text-white bg-transparent px-8 py-4 text-lg font-semibold hover:!bg-white hover:!text-[var(--primary-blue)] transition-all duration-300 shadow-lg"
            onClick={() => scrollToPricing()}
          >
            View Pricing
          </Button>
          <Button 
            variant="outline"
            size="lg"
            className="border-2 border-white !text-white bg-transparent px-8 py-4 text-lg font-semibold hover:!bg-white hover:!text-[var(--primary-blue)] transition-all duration-300 shadow-lg"
            onClick={() => setLocation("/admin")}
          >
            Interactive Demo
          </Button>
        </motion.div>

        <motion.div 
          className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-8 text-white/80 text-sm"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          viewport={{ once: true }}
        >
          {benefits.map((benefit, index) => (
            <motion.div
              key={index}
              className="flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
            >
              <Check className="w-5 h-5" />
              <span>{benefit}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
