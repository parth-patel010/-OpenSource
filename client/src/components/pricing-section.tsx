import { motion } from "framer-motion";
import { Check, Star, Crown, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";

export default function PricingSection() {
  const [, setLocation] = useLocation();

  const trialFeatures = [
    "Digital QR Menu",
    "Unlimited menu items",
    "Advanced customization",
    "Order management",
    "Payment gateway integration",
    "Analytics dashboard",
    "Custom branding",
    "Multiple locations",
    "Priority support",
    "Mobile responsive"
  ];

  return (
    <section id="pricing" className="py-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            Start Your 14-Day Free Trial
          </h2>
          <p className="text-2xl text-gray-600 max-w-3xl mx-auto mb-6">
            Ab hoga Business boost kyuki aagaya hai EatnSay! 
          </p>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Get full access to all premium features. No credit card required. Cancel anytime.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-[var(--primary-blue)] text-white px-6 py-2 text-lg">
                🚀 Full Access Trial
              </Badge>
            </div>
            <Card className="border-[var(--primary-blue)] border-2 shadow-xl">
              <CardHeader className="text-center pb-6">
                <div className="flex justify-center mb-6">
                  <div className="p-4 rounded-full bg-[var(--primary-blue)]">
                    <Crown className="w-12 h-12 text-white" />
                  </div>
                </div>
                <CardTitle className="text-3xl font-bold text-gray-900">14-Day Free Trial</CardTitle>
                <div className="mt-6">
                  <span className="text-6xl font-bold text-[var(--primary-blue)]">FREE</span>
                  <span className="text-xl text-gray-600 ml-2">for 14 days</span>
                </div>
                <p className="text-lg text-gray-600 mt-4">Full access to all premium features</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  {trialFeatures.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <Check className="w-5 h-5 text-green-500" />
                      </div>
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
                <Button
                  className="w-full bg-[var(--primary-blue)] hover:bg-[var(--primary-deep)] text-white text-lg py-6"
                  size="lg"
                  onClick={() => setLocation("/register-hotel")}
                >
                  Start Your Free Trial Now
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
        >
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 mb-6">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">🚀 14 Days Free Trial</h3>
            <p className="text-lg text-gray-700 mb-4">
              Ab hoga Business boost kyuki aagaya hai EatnSay!
            </p>
            <p className="text-gray-600">
              Start today with full access to all features. No credit card required.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-8 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Cancel anytime</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>No setup fees</span>
            </div>
            <div className="flex items-center space-x-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>24/7 support</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}