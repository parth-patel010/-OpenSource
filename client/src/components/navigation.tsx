import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useLocation } from "wouter";
import EatNSayLogo from "@/assets/logo.png";
import { Button } from "@/components/ui/button";

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <motion.nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? "bg-white/90 backdrop-blur-md border-b border-gray-100" : "bg-white/90 backdrop-blur-md"
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img src={EatNSayLogo} alt="EatNSay Logo" className="w-12 h-12 object-contain" />
            <span className="text-2xl font-bold">
              <span className="text-[#22262a]">Eat </span>
              <span className="text-[#2463eb]">N</span>
              <span className="text-[#22262a]"> Say</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => scrollToSection("how-it-works")}
              className="text-gray-600 hover:text-[var(--primary-blue)] transition-colors"
            >
              How It Works
            </button>
            <button 
              onClick={() => scrollToSection("features")}
              className="text-gray-600 hover:text-[var(--primary-blue)] transition-colors"
            >
              Features
            </button>
            <button 
              onClick={() => scrollToSection("pricing")}
              className="text-gray-600 hover:text-[var(--primary-blue)] transition-colors"
            >
              Pricing
            </button>
            
          </div>

          {/* Desktop CTA Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <Button 
              variant="ghost" 
              className="text-gray-600 hover:text-[var(--primary-blue)]"
              onClick={() => setLocation("/hotel-login")}
            >
              Sign In
            </Button>
            <Button 
              className="bg-[var(--primary-blue)] hover:bg-[var(--primary-deep)] text-white transform hover:scale-105 transition-all duration-200"
              onClick={() => setLocation("/register-hotel")}
            >
              Get Started
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <motion.div
            className="md:hidden mt-4 pb-4 border-t border-gray-100"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex flex-col space-y-4 pt-4">
              <button 
                onClick={() => scrollToSection("how-it-works")}
                className="text-gray-600 hover:text-[var(--primary-blue)] transition-colors text-left"
              >
                How It Works
              </button>
              <button 
                onClick={() => scrollToSection("features")}
                className="text-gray-600 hover:text-[var(--primary-blue)] transition-colors text-left"
              >
                Features
              </button>
              <button 
                onClick={() => scrollToSection("pricing")}
                className="text-gray-600 hover:text-[var(--primary-blue)] transition-colors text-left"
              >
                Pricing
              </button>
              
              <div className="flex flex-col space-y-2 pt-4">
                <Button 
                  variant="ghost" 
                  className="justify-start"
                  onClick={() => setLocation("/hotel-login")}
                >
                  Sign In
                </Button>
                <Button 
                  className="bg-[var(--primary-blue)] hover:bg-[var(--primary-deep)] text-white justify-start"
                  onClick={() => setLocation("/register-hotel")}
                >
                  Get Started
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.nav>
  );
}
