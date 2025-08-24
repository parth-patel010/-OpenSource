import { motion } from "framer-motion";
import { QrCode } from "lucide-react";
import { Link } from "wouter";
import logoImage from "@/assets/logo.png";

export default function Footer() {
  const footerSections = [
    {
      title: "Product",
      links: ["Features", "Pricing", "Demo", "API"]
    },
    {
      title: "Support", 
      links: ["Help Center", "Contact Us", "Status", "Documentation"]
    },
    {
      title: "Company",
      links: ["About", "Blog"]
    }
  ];

  const socialIcons = [
    {
      name: "Instagram",
      path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
    },
    {
      name: "LinkedIn",
      path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
    },
    {
      name: "Facebook",
      path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
    }
  ];

  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8">
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center space-x-2">
              <img 
                src={logoImage} 
                alt="EatNSay Logo" 
                className="w-8 h-8 object-contain"
              />
              <span className="text-xl font-bold">EatNSay</span>
            </div>
            <p className="text-gray-400 leading-relaxed">
              Transforming restaurant experiences with contactless digital menu solutions.
            </p>
            <div className="flex space-x-4">
              {socialIcons.map((icon, index) => (
                <motion.a
                  key={index}
                  href="#"
                  className="text-gray-400 hover:text-white transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d={icon.path} />
                  </svg>
                </motion.a>
              ))}
            </div>
          </motion.div>

          {footerSections.map((section, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <h4 className="font-semibold mb-4">{section.title}</h4>
              <div className="space-y-2">
                {section.links.map((link, linkIndex) => {
                  const linkMap: { [key: string]: string } = {
                    "Help Center": "/help-center",
                    "Contact Us": "/contact-us",
                    "Status": "/status",
                    "Documentation": "/documentation",
                    "About": "/about",
                    "Blog": "/blog",
                    "Features": "#features",
                    "Pricing": "#pricing",
                    "Demo": "/register-hotel",
                    "API": "/api"
                  };
                  
                  const linkPath = linkMap[link] || "#";
                  
                  if (linkPath.startsWith("#")) {
                    return (
                      <motion.a
                        key={linkIndex}
                        href={linkPath}
                        className="text-gray-400 hover:text-white transition-colors block"
                        whileHover={{ x: 5 }}
                      >
                        {link}
                      </motion.a>
                    );
                  }
                  
                  return (
                    <Link key={linkIndex} href={linkPath}>
                      <motion.div
                        className="text-gray-400 hover:text-white transition-colors block cursor-pointer"
                        whileHover={{ x: 5 }}
                      >
                        {link}
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div 
          className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          viewport={{ once: true }}
        >
          <p className="text-gray-400">© 2025 EatNSay. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            {[
              { label: "Privacy Policy", path: "/privacy-policy" },
              { label: "Terms of Service", path: "/terms-conditions" },
              { label: "Cookie Policy", path: "/cookie-policy" }
            ].map((link, index) => (
              <Link key={index} href={link.path}>
                <motion.div
                  className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                  whileHover={{ y: -2 }}
                >
                  {link.label}
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
