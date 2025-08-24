import { motion } from "framer-motion";

export default function CookiePolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Cookie Policy</h1>
          <div className="bg-white rounded-lg shadow-sm p-8 space-y-6">
            
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. What Are Cookies</h2>
              <p className="text-gray-700 leading-relaxed">
                Cookies are small text files that are stored on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and analyzing how you use our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Types of Cookies We Use</h2>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Essential Cookies</h3>
                  <p className="text-gray-700">Required for basic website functionality, including security and authentication.</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Analytics Cookies</h3>
                  <p className="text-gray-700">Help us understand how visitors interact with our website to improve our services.</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Functionality Cookies</h3>
                  <p className="text-gray-700">Remember your preferences and settings to enhance your user experience.</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Performance Cookies</h3>
                  <p className="text-gray-700">Monitor website performance and help us optimize loading times and functionality.</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. How We Use Cookies</h2>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>To keep you logged in to your account</li>
                <li>To remember your preferences and settings</li>
                <li>To analyze website traffic and usage patterns</li>
                <li>To improve website performance and user experience</li>
                <li>To provide personalized content and features</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Third-Party Cookies</h2>
              <p className="text-gray-700 leading-relaxed">
                We may use third-party services that place cookies on your device. These include analytics providers and payment processors. Each third party has their own privacy and cookie policies.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Managing Cookies</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                You can control cookies through your browser settings:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-1">
                <li>Block all cookies</li>
                <li>Accept only first-party cookies</li>
                <li>Delete existing cookies</li>
                <li>Be notified when cookies are set</li>
              </ul>
              <p className="text-gray-700 leading-relaxed mt-3">
                Note: Disabling certain cookies may affect website functionality and your user experience.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Cookie Retention</h2>
              <p className="text-gray-700 leading-relaxed">
                Session cookies are deleted when you close your browser. Persistent cookies remain until they expire or you delete them. Most of our cookies expire within 30 days to 1 year.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Updates to This Policy</h2>
              <p className="text-gray-700 leading-relaxed">
                We may update this Cookie Policy from time to time. Any changes will be posted on this page with the updated date.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Contact Us</h2>
              <p className="text-gray-700 leading-relaxed">
                If you have questions about our use of cookies, please contact us at privacy@eatnsay.com
              </p>
            </section>

            <div className="text-sm text-gray-500 pt-6 border-t">
              Last updated: January 2025
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}