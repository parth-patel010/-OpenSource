import { motion } from "framer-motion";
import { Code, Key, Database, Webhook, Shield, Zap } from "lucide-react";
import { useState } from "react";

export default function ApiIntegration() {
  const [activeTab, setActiveTab] = useState("overview");

  const endpoints = [
    {
      method: "GET",
      path: "/api/restaurants",
      description: "Retrieve restaurant information",
      params: "id (optional)",
      response: "Restaurant object with menu data"
    },
    {
      method: "POST",
      path: "/api/orders",
      description: "Create a new order",
      params: "restaurant_id, items[], customer_info",
      response: "Order object with confirmation details"
    },
    {
      method: "GET",
      path: "/api/orders/{id}",
      description: "Get order details",
      params: "order_id",
      response: "Complete order information"
    },
    {
      method: "PATCH",
      path: "/api/orders/{id}/status",
      description: "Update order status",
      params: "status (pending|confirmed|preparing|ready|completed)",
      response: "Updated order object"
    },
    {
      method: "GET",
      path: "/api/menu/{restaurant_id}",
      description: "Get restaurant menu",
      params: "restaurant_id, category (optional)",
      response: "Menu structure with categories and items"
    },
    {
      method: "POST",
      path: "/api/webhooks",
      description: "Register webhook endpoints",
      params: "url, events[], secret",
      response: "Webhook configuration object"
    }
  ];

  const sdks = [
    {
      language: "JavaScript",
      code: `npm install eatnsay-sdk

import EatNSay from 'eatnsay-sdk';

const client = new EatNSay({
  apiKey: 'your-api-key',
  environment: 'production'
});

// Get restaurant menu
const menu = await client.menu.get(restaurantId);

// Create order
const order = await client.orders.create({
  restaurantId: 'rest_123',
  items: [
    { itemId: 'item_456', quantity: 2 }
  ],
  customerInfo: {
    name: 'John Doe',
    phone: '+1234567890'
  }
});`
    },
    {
      language: "Python",
      code: `pip install eatnsay

import eatnsay

client = eatnsay.Client(
    api_key='your-api-key',
    environment='production'
)

# Get restaurant menu
menu = client.menu.get(restaurant_id)

# Create order
order = client.orders.create(
    restaurant_id='rest_123',
    items=[
        {'item_id': 'item_456', 'quantity': 2}
    ],
    customer_info={
        'name': 'John Doe',
        'phone': '+1234567890'
    }
)`
    },
    {
      language: "PHP",
      code: `composer require eatnsay/sdk

use EatNSay\\Client;

$client = new Client([
    'api_key' => 'your-api-key',
    'environment' => 'production'
]);

// Get restaurant menu
$menu = $client->menu->get($restaurantId);

// Create order
$order = $client->orders->create([
    'restaurant_id' => 'rest_123',
    'items' => [
        ['item_id' => 'item_456', 'quantity' => 2]
    ],
    'customer_info' => [
        'name' => 'John Doe',
        'phone' => '+1234567890'
    ]
]);`
    }
  ];

  const webhookEvents = [
    "order.created",
    "order.updated", 
    "order.completed",
    "order.cancelled",
    "menu.updated",
    "restaurant.updated"
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">API Endpoints</h3>
              <div className="space-y-3">
                {endpoints.map((endpoint, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        endpoint.method === 'GET' ? 'bg-green-100 text-green-700' :
                        endpoint.method === 'POST' ? 'bg-blue-100 text-blue-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {endpoint.method}
                      </span>
                      <code className="text-sm font-mono text-gray-800">{endpoint.path}</code>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">{endpoint.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-500">
                      <div><strong>Parameters:</strong> {endpoint.params}</div>
                      <div><strong>Response:</strong> {endpoint.response}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case "authentication":
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">API Key Authentication</h3>
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <code className="text-sm">
                  curl -H "Authorization: Bearer YOUR_API_KEY" \<br/>
                  &nbsp;&nbsp;&nbsp;&nbsp;https://api.eatnsay.com/v1/restaurants
                </code>
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Getting Your API Key</h4>
                  <ol className="list-decimal list-inside space-y-2 text-gray-700">
                    <li>Log in to your EatNSay dashboard</li>
                    <li>Navigate to Settings → API Keys</li>
                    <li>Click "Generate New API Key"</li>
                    <li>Copy and securely store your key</li>
                  </ol>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Security Best Practices</h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    <li>Never expose API keys in client-side code</li>
                    <li>Use environment variables to store keys</li>
                    <li>Rotate keys regularly (every 90 days)</li>
                    <li>Monitor API usage for unusual activity</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );
      case "sdks":
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Official SDKs</h3>
              <p className="text-gray-600 mb-6">
                Use our official SDKs to integrate EatNSay into your applications quickly and easily.
              </p>
              <div className="space-y-6">
                {sdks.map((sdk, index) => (
                  <div key={index}>
                    <h4 className="font-semibold text-gray-900 mb-3">{sdk.language}</h4>
                    <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                      <pre className="text-sm text-gray-300">
                        <code>{sdk.code}</code>
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case "webhooks":
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Webhook Integration</h3>
              <p className="text-gray-600 mb-6">
                Receive real-time notifications when events occur in your restaurant.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Available Events</h4>
                  <ul className="space-y-2">
                    {webhookEvents.map((event, index) => (
                      <li key={index} className="flex items-center text-gray-700">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mr-3" />
                        <code className="text-sm">{event}</code>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Setup Example</h4>
                  <div className="bg-gray-900 rounded-lg p-4">
                    <pre className="text-sm text-gray-300">
                      <code>{`POST /api/webhooks
{
  "url": "https://yourapp.com/webhook",
  "events": ["order.created", "order.updated"],
  "secret": "webhook_secret_key"
}`}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">API Integration</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Integrate EatNSay's powerful API into your applications and workflows
          </p>
        </motion.div>

        {/* API Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            {
              icon: <Zap className="w-8 h-8" />,
              title: "High Performance",
              description: "Fast, reliable API with 99.9% uptime"
            },
            {
              icon: <Shield className="w-8 h-8" />,
              title: "Secure",
              description: "Enterprise-grade security with API key authentication"
            },
            {
              icon: <Code className="w-8 h-8" />,
              title: "Developer Friendly",
              description: "RESTful design with comprehensive documentation"
            }
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-lg p-6 text-center shadow-sm"
            >
              <div className="flex justify-center mb-4 text-blue-600">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600 text-sm">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabbed Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white rounded-lg shadow-sm overflow-hidden"
        >
          <div className="border-b border-gray-200">
            <div className="flex space-x-8 px-8">
              {[
                { id: "overview", label: "API Overview", icon: <Database className="w-4 h-4" /> },
                { id: "authentication", label: "Authentication", icon: <Key className="w-4 h-4" /> },
                { id: "sdks", label: "SDKs", icon: <Code className="w-4 h-4" /> },
                { id: "webhooks", label: "Webhooks", icon: <Webhook className="w-4 h-4" /> }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                    activeTab === tab.id 
                      ? "border-blue-600 text-blue-600" 
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab.icon}
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="p-8">
            {renderTabContent()}
          </div>
        </motion.div>

        {/* Rate Limits */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-white rounded-lg shadow-sm p-8 mt-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Rate Limits & Quotas</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 mb-2">1,000</div>
              <div className="text-sm text-gray-600">Requests per hour</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600 mb-2">100</div>
              <div className="text-sm text-gray-600">Requests per minute</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 mb-2">10MB</div>
              <div className="text-sm text-gray-600">Max request size</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600 mb-2">50ms</div>
              <div className="text-sm text-gray-600">Avg response time</div>
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Start Building with Our API</h2>
          <p className="text-blue-100 mb-6">
            Get your API key and start integrating EatNSay into your applications today
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => window.location.href = '/register-hotel'}
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Get API Key
            </button>
            <button 
              onClick={() => window.location.href = '/api'}
              className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              View Full API Docs
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}