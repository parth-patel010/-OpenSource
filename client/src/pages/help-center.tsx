import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, Book, Phone, Mail } from "lucide-react";

export default function HelpCenter() {
  const helpCategories = [
    {
      title: "Getting Started",
      icon: Book,
      articles: [
        "How to create your first digital menu",
        "Setting up QR codes for tables",
        "Customizing your menu design",
        "Managing menu categories and items"
      ]
    },
    {
      title: "Order Management",
      icon: MessageCircle,
      articles: [
        "Processing customer orders",
        "Managing order status updates",
        "Setting up payment methods",
        "Handling customer feedback"
      ]
    },
    {
      title: "Account & Billing",
      icon: Phone,
      articles: [
        "Understanding your subscription",
        "Updating payment information",
        "Managing multiple locations",
        "Canceling your subscription"
      ]
    },
    {
      title: "Technical Support",
      icon: Mail,
      articles: [
        "Troubleshooting QR code issues",
        "Menu not loading properly",
        "Integration problems",
        "Mobile optimization tips"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Help Center</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Find answers to common questions and get support for your EatNSay experience
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {helpCategories.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow">
                <CardHeader className="text-center">
                  <div className="flex justify-center mb-4">
                    <div className="p-3 rounded-full bg-blue-100">
                      <category.icon className="w-8 h-8 text-blue-600" />
                    </div>
                  </div>
                  <CardTitle className="text-lg">{category.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {category.articles.map((article, articleIndex) => (
                      <li key={articleIndex}>
                        <a
                          href="#"
                          className="text-sm text-gray-600 hover:text-blue-600 transition-colors block"
                        >
                          {article}
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>


      </div>
    </div>
  );
}