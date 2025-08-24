import { motion } from "framer-motion";
import { Shield, Lock, Eye, UserCheck, Database, Globe } from "lucide-react";

export default function SecurityPrivacy() {
  const securityFeatures = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Data Encryption",
      description: "End-to-end encryption for all data transmission and storage",
      details: [
        "AES-256 encryption for data at rest",
        "TLS 1.3 for data in transit",
        "Encrypted database backups",
        "Secure key management system"
      ]
    },
    {
      icon: <Lock className="w-8 h-8" />,
      title: "Access Control",
      description: "Multi-layer authentication and authorization",
      details: [
        "Two-factor authentication (2FA)",
        "Role-based access control",
        "Session management and timeout",
        "API key authentication"
      ]
    },
    {
      icon: <Database className="w-8 h-8" />,
      title: "Data Protection",
      description: "Comprehensive data protection and privacy measures",
      details: [
        "Regular security audits",
        "Automated vulnerability scanning",
        "Secure data deletion",
        "Privacy by design principles"
      ]
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Compliance",
      description: "Adherence to international security standards",
      details: [
        "GDPR compliance",
        "SOC 2 Type II certified",
        "ISO 27001 standards",
        "PCI DSS compliance"
      ]
    }
  ];

  const privacyPrinciples = [
    {
      title: "Data Minimization",
      description: "We only collect data that is necessary for providing our services"
    },
    {
      title: "Purpose Limitation",
      description: "Data is used only for the specific purposes for which it was collected"
    },
    {
      title: "Transparency",
      description: "Clear information about what data we collect and how it's used"
    },
    {
      title: "User Control",
      description: "Users have control over their data with options to access, modify, or delete"
    },
    {
      title: "Data Accuracy",
      description: "We ensure data is accurate, complete, and kept up-to-date"
    },
    {
      title: "Storage Limitation",
      description: "Data is retained only as long as necessary for its intended purpose"
    }
  ];

  const userRights = [
    {
      icon: <Eye className="w-6 h-6" />,
      title: "Right to Access",
      description: "Request a copy of all personal data we hold about you"
    },
    {
      icon: <UserCheck className="w-6 h-6" />,
      title: "Right to Rectification",
      description: "Correct any inaccurate or incomplete personal data"
    },
    {
      icon: <Lock className="w-6 h-6" />,
      title: "Right to Erasure",
      description: "Request deletion of your personal data under certain conditions"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Right to Portability",
      description: "Receive your data in a structured, machine-readable format"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Security & Privacy</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your data security and privacy are our top priorities. Learn how we protect your information.
          </p>
        </motion.div>

        {/* Security Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-8 mb-12 text-white"
        >
          <div className="text-center mb-8">
            <Shield className="w-16 h-16 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-4">Enterprise-Grade Security</h2>
            <p className="text-blue-100 max-w-2xl mx-auto">
              EatNSay employs industry-leading security measures to protect your restaurant data and customer information.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">99.9%</div>
              <div className="text-blue-100">Uptime Guarantee</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">256-bit</div>
              <div className="text-blue-100">AES Encryption</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">24/7</div>
              <div className="text-blue-100">Security Monitoring</div>
            </div>
          </div>
        </motion.div>

        {/* Security Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {securityFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm p-8"
            >
              <div className="flex items-center space-x-4 mb-6">
                <div className="text-blue-600">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              </div>
              <ul className="space-y-2">
                {feature.details.map((detail, detailIndex) => (
                  <li key={detailIndex} className="flex items-center text-gray-700">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-3" />
                    {detail}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Privacy Principles */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Privacy by Design</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {privacyPrinciples.map((principle, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">{principle.title}</h3>
                <p className="text-gray-600 text-sm">{principle.description}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* User Rights */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Your Data Rights</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {userRights.map((right, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="text-blue-600 mt-1">
                  {right.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">{right.title}</h3>
                  <p className="text-gray-600 text-sm">{right.description}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Data Collection */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">What Data We Collect</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Restaurant Data</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Restaurant name, address, and contact information</li>
                <li>• Menu items, descriptions, and pricing</li>
                <li>• Order history and transaction data</li>
                <li>• Staff account information and permissions</li>
                <li>• Payment processing information</li>
                <li>• Analytics and usage statistics</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Data</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Name and contact information (when provided)</li>
                <li>• Order preferences and history</li>
                <li>• Payment information (processed by secure partners)</li>
                <li>• Device and browser information</li>
                <li>• Location data (for delivery services)</li>
                <li>• Feedback and review data</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Security Best Practices */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.1 }}
          className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Security Best Practices for Users</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Security</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Use strong, unique passwords</li>
                <li>• Enable two-factor authentication</li>
                <li>• Regularly review account activity</li>
                <li>• Log out from shared devices</li>
                <li>• Keep contact information updated</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Protection</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Review privacy settings regularly</li>
                <li>• Be cautious with data sharing</li>
                <li>• Report suspicious activity immediately</li>
                <li>• Keep software and browsers updated</li>
                <li>• Use secure networks for accessing accounts</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Incident Response */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.3 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Incident Response</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Our Commitment</h3>
              <p className="text-gray-700 mb-4">
                In the unlikely event of a security incident, we follow a comprehensive response plan:
              </p>
              <ul className="space-y-2 text-gray-700">
                <li>• Immediate containment and assessment of the incident</li>
                <li>• Notification to affected users within 72 hours</li>
                <li>• Cooperation with relevant authorities when required</li>
                <li>• Transparent communication about the incident and remediation steps</li>
                <li>• Implementation of additional security measures to prevent recurrence</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Reporting Security Issues</h3>
              <p className="text-gray-700 mb-2">
                If you discover a security vulnerability, please report it to us immediately:
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">
                  <strong>Email:</strong> security@eatnsay.com<br/>
                  <strong>Response Time:</strong> Within 24 hours<br/>
                  <strong>Bug Bounty:</strong> Available for qualifying vulnerabilities
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Contact and Support */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.5 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Questions About Security or Privacy?</h2>
          <p className="text-blue-100 mb-6">
            Our security and privacy team is here to help with any questions or concerns
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => window.location.href = '/contact-us'}
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Contact Security Team
            </button>
            <button 
              onClick={() => window.location.href = '/privacy-policy'}
              className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Read Privacy Policy
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}