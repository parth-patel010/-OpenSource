import { motion } from "framer-motion";
import { Palette, Layout, Image, Type, Smartphone, Monitor } from "lucide-react";

export default function Customization() {
  const themes = [
    {
      name: "Ocean Breeze",
      description: "Cool blues and whites with a modern, clean aesthetic",
      colors: ["#1e40af", "#3b82f6", "#60a5fa", "#dbeafe"],
      style: "Modern & Professional"
    },
    {
      name: "Midnight Dark",
      description: "Elegant dark theme with gold accents for upscale dining",
      colors: ["#1f2937", "#374151", "#fbbf24", "#f3f4f6"],
      style: "Elegant & Sophisticated"
    },
    {
      name: "Warm Sunset",
      description: "Warm oranges and reds creating an inviting atmosphere",
      colors: ["#ea580c", "#fb923c", "#fed7aa", "#fefbf2"],
      style: "Warm & Inviting"
    },
    {
      name: "Nature Green",
      description: "Fresh greens and earth tones for organic restaurants",
      colors: ["#16a34a", "#22c55e", "#bbf7d0", "#f0fdf4"],
      style: "Fresh & Natural"
    },
    {
      name: "Royal Purple",
      description: "Rich purples with gold highlights for luxury dining",
      colors: ["#7c3aed", "#a855f7", "#e9d5ff", "#faf5ff"],
      style: "Luxury & Premium"
    },
    {
      name: "Classic White",
      description: "Clean white background with blue accents",
      colors: ["#ffffff", "#f8fafc", "#2563eb", "#1e40af"],
      style: "Clean & Minimal"
    }
  ];

  const customizationOptions = [
    {
      icon: <Palette className="w-8 h-8" />,
      title: "Color Schemes",
      description: "Choose from professionally designed color palettes",
      features: [
        "6 pre-designed themes",
        "Custom color picker",
        "Brand color matching",
        "Accessibility compliant colors"
      ]
    },
    {
      icon: <Layout className="w-8 h-8" />,
      title: "Layout Options",
      description: "Customize the layout and structure of your menu",
      features: [
        "Grid or list view options",
        "Category display styles",
        "Item card layouts",
        "Navigation positioning"
      ]
    },
    {
      icon: <Type className="w-8 h-8" />,
      title: "Typography",
      description: "Select fonts that match your brand personality",
      features: [
        "Multiple font families",
        "Font size controls",
        "Text weight options",
        "Language support"
      ]
    },
    {
      icon: <Image className="w-8 h-8" />,
      title: "Branding",
      description: "Add your logo and brand elements",
      features: [
        "Logo upload and positioning",
        "Brand color integration",
        "Custom headers and footers",
        "Social media links"
      ]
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
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Menu Customization</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create a unique digital menu that perfectly represents your restaurant's brand
          </p>
        </motion.div>

        {/* Theme Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Professional Themes</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {themes.map((theme, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="mb-4">
                  <div className="flex space-x-2 mb-3">
                    {theme.colors.map((color, colorIndex) => (
                      <div
                        key={colorIndex}
                        className="w-6 h-6 rounded-full border border-gray-200"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{theme.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{theme.description}</p>
                  <span className="inline-block bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                    {theme.style}
                  </span>
                </div>
                <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded transition-colors">
                  Preview Theme
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Customization Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {customizationOptions.map((option, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm p-8"
            >
              <div className="flex items-center space-x-4 mb-6">
                <div className="text-blue-600">
                  {option.icon}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{option.title}</h3>
                  <p className="text-gray-600">{option.description}</p>
                </div>
              </div>
              <ul className="space-y-2">
                {option.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center text-gray-700">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mr-3" />
                    {feature}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Responsive Design */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Responsive Design</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-center space-x-6">
              <div className="text-blue-600">
                <Smartphone className="w-16 h-16" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Mobile Optimized</h3>
                <p className="text-gray-600">
                  Your menu looks perfect on all mobile devices with touch-friendly navigation 
                  and optimized layouts for small screens.
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="text-blue-600">
                <Monitor className="w-16 h-16" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Desktop Ready</h3>
                <p className="text-gray-600">
                  Full-featured desktop experience with expanded layouts and enhanced 
                  functionality for larger screens and tablets.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Customization Guide */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="bg-white rounded-lg shadow-sm p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Customization Steps</h2>
          
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">1</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Choose Your Base Theme</h3>
                <p className="text-gray-600">Select one of our professionally designed themes that best matches your restaurant's atmosphere.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">2</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Your Logo</h3>
                <p className="text-gray-600">Add your restaurant logo and adjust its size and positioning to maintain brand consistency.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">3</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Customize Colors</h3>
                <p className="text-gray-600">Fine-tune colors to match your brand palette or create a completely custom color scheme.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">4</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Preview & Publish</h3>
                <p className="text-gray-600">Preview your customized menu on different devices and publish when you're satisfied with the design.</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Best Practices */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-8 mb-12"
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Design Best Practices</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Color Selection</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Use high contrast for text readability</li>
                <li>• Limit your color palette to 3-4 main colors</li>
                <li>• Consider your restaurant's atmosphere and cuisine type</li>
                <li>• Test colors in different lighting conditions</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Logo Guidelines</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Use high-resolution PNG or SVG files</li>
                <li>• Maintain logo proportions and clarity</li>
                <li>• Position logo prominently but not overwhelming</li>
                <li>• Ensure logo works on light and dark backgrounds</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Layout Considerations</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Keep navigation simple and intuitive</li>
                <li>• Use white space effectively for readability</li>
                <li>• Organize content in logical hierarchies</li>
                <li>• Test on multiple device sizes</li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Accessibility</h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Ensure sufficient color contrast ratios</li>
                <li>• Use readable font sizes (minimum 14px)</li>
                <li>• Provide alternative text for images</li>
                <li>• Test with screen readers when possible</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.1 }}
          className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg shadow-lg p-8 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Create Your Unique Menu Design</h2>
          <p className="text-purple-100 mb-6">
            Start customizing your digital menu today with our powerful design tools
          </p>
          <button 
            onClick={() => window.location.href = '/register-hotel'}
            className="bg-white text-purple-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Start Customizing
          </button>
        </motion.div>
      </div>
    </div>
  );
}