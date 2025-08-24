import { motion } from "framer-motion";
import { Building2, QrCode, Smartphone } from "lucide-react";

export default function HowItWorksSection() {
  const steps = [
    {
      icon: Building2,
      title: "Register Your Hotel",
      description: "Create your account and add your hotel details. Upload your existing menu or build a new one with our intuitive editor.",
      color: "bg-[var(--primary-blue)]",
      bgColor: "from-blue-100 to-blue-50",
      number: 1
    },
    {
      icon: QrCode,
      title: "Generate QR Codes",
      description: "Instantly generate unique QR codes for each table. Print them or display them digitally - we provide high-quality downloads.",
      color: "bg-[var(--accent-blue)]",
      bgColor: "from-blue-100 to-indigo-50",
      number: 2
    },
    {
      icon: Smartphone,
      title: "Customers View Menu",
      description: "Guests scan the QR code with their phone camera and instantly access your menu. No app downloads required!",
      color: "bg-green-500",
      bgColor: "from-green-100 to-emerald-100",
      number: 3
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  return (
    <section id="how-it-works" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl font-bold text-[var(--text-primary)] mb-4">How It Works</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get your contactless menu system up and running in minutes with our simple three-step process.
          </p>
        </motion.div>

        <motion.div 
          className="grid md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {steps.map((step, index) => (
            <motion.div
              key={index}
              className="text-center group"
              variants={itemVariants}
            >
              <motion.div 
                className={`bg-gradient-to-br ${step.bgColor} rounded-2xl p-8 mb-6 group-hover:shadow-xl transition-all duration-300`}
                whileHover={{ y: -8, scale: 1.02 }}
              >
                <motion.div 
                  className={`w-16 h-16 ${step.color} rounded-xl flex items-center justify-center mx-auto mb-4`}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ duration: 0.3 }}
                >
                  <step.icon className="w-8 h-8 text-white" />
                </motion.div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-3">{step.title}</h3>
                <p className="text-gray-600">
                  {step.description}
                </p>
              </motion.div>
              <motion.div 
                className="flex items-center justify-center"
                whileHover={{ scale: 1.1 }}
              >
                <div className={`w-8 h-8 ${step.color}/20 rounded-full flex items-center justify-center text-${step.color.split('-')[1]}-500 font-bold`}>
                  {step.number}
                </div>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* Connection Lines */}
        <div className="hidden md:block relative mt-8">
          <div className="absolute top-1/2 left-1/3 w-1/3 h-0.5 bg-gradient-to-r from-[var(--primary-blue)] to-[var(--accent-blue)] transform -translate-y-1/2"></div>
          <div className="absolute top-1/2 right-1/3 w-1/3 h-0.5 bg-gradient-to-r from-[var(--accent-blue)] to-green-500 transform -translate-y-1/2"></div>
        </div>
      </div>
    </section>
  );
}
