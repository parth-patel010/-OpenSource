import { motion } from "framer-motion";
import { Smartphone, Zap, Shield, Phone, BarChart3, Cloud, Heart } from "lucide-react";

export default function FeaturesSection() {
  const mainFeatures = [
    {
      icon: Smartphone,
      title: "No App Needed",
      description: "Customers access your menu directly through their phone's camera. No downloads, no sign-ups, no friction.",
      color: "text-[var(--primary-blue)]",
      bgColor: "bg-[var(--primary-blue)]/10",
      hoverBg: "group-hover:bg-[var(--primary-blue)]"
    },
    {
      icon: Zap,
      title: "Real-time Updates",
      description: "Update prices, add daily specials, or mark items as unavailable instantly. Changes reflect immediately for all customers.",
      color: "text-[var(--accent-blue)]",
      bgColor: "bg-[var(--accent-blue)]/10",
      hoverBg: "group-hover:bg-[var(--accent-blue)]"
    },
    {
      icon: Shield,
      title: "Contactless & Clean",
      description: "Eliminate physical menus completely. Reduce contact points and maintain the highest hygiene standards for your guests.",
      color: "text-green-500",
      bgColor: "bg-green-100",
      hoverBg: "group-hover:bg-green-500"
    }
  ];

  const additionalFeatures = [
    { icon: Phone, title: "Dedicated Support", subtitle: "Professional assistance", color: "text-[var(--primary-blue)]" },
    { icon: BarChart3, title: "Performance Insights", subtitle: "Menu analytics dashboard", color: "text-[var(--accent-blue)]" },
    { icon: Cloud, title: "Cloud Sync", subtitle: "Always up to date", color: "text-green-500" },
    { icon: Heart, title: "Multi-language", subtitle: "Serve global guests", color: "text-purple-500" }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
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
    <section id="features" className="py-20 bg-[var(--bg-light)]">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl font-bold text-[var(--text-primary)] mb-4">Why Choose EatNSay?</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Powerful features designed to enhance your guests' dining experience while simplifying your operations.
          </p>
        </motion.div>

        <motion.div 
          className="grid md:grid-cols-3 gap-8 mb-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {mainFeatures.map((feature, index) => (
            <motion.div
              key={index}
              className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 group"
              variants={itemVariants}
              whileHover={{ y: -8 }}
            >
              <div className="flex items-center mb-6">
                <motion.div 
                  className={`w-12 h-12 ${feature.bgColor} rounded-xl flex items-center justify-center mr-4 ${feature.hoverBg} group-hover:scale-110 transition-all duration-300`}
                  whileHover={{ rotate: 5 }}
                >
                  <feature.icon className={`w-6 h-6 ${feature.color} group-hover:text-white transition-colors duration-300`} />
                </motion.div>
                <h3 className="text-xl font-semibold text-[var(--text-primary)]">{feature.title}</h3>
              </div>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Additional Features Grid */}
        <motion.div 
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {additionalFeatures.map((feature, index) => (
            <motion.div
              key={index}
              className="text-center group"
              variants={itemVariants}
              whileHover={{ y: -5 }}
            >
              <motion.div 
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 ${
                  feature.color === 'text-[var(--primary-blue)]' ? 'bg-blue-100' :
                  feature.color === 'text-[var(--accent-blue)]' ? 'bg-blue-100' :
                  feature.color === 'text-green-500' ? 'bg-green-100' :
                  feature.color === 'text-purple-500' ? 'bg-purple-100' : 'bg-gray-100'
                }`}
                whileHover={{ rotate: 10 }}
              >
                <feature.icon className={`w-8 h-8 ${feature.color}`} />
              </motion.div>
              <h4 className="font-semibold text-[var(--text-primary)] mb-2">{feature.title}</h4>
              <p className="text-sm text-gray-600">{feature.subtitle}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
