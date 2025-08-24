import { motion } from "framer-motion";
import { Calendar, User, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Blog() {
  const blogPosts = [
    {
      id: 1,
      title: "How Rajdhani Restaurant Increased Orders by 300% with EatNSay",
      excerpt: "Discover how this popular Indian restaurant in Mumbai transformed their customer experience and boosted revenue using our digital menu solution.",
      author: "EatNSay Team",
      date: "January 15, 2025",
      category: "Success Story",
      readTime: "5 min read",
      image: "/api/placeholder/400/250"
    },
    {
      id: 2,
      title: "Gurukripa Hotel's Journey to Contactless Dining Excellence",
      excerpt: "Learn how this traditional hotel in Delhi modernized their operations while maintaining their authentic charm with EatNSay's digital solutions.",
      author: "Abhijit Chauhan",
      date: "January 12, 2025",
      category: "Case Study",
      readTime: "7 min read",
      image: "/api/placeholder/400/250"
    },
    {
      id: 3,
      title: "Why Shree Krishna Restaurant Chose EatNSay Over Competitors",
      excerpt: "The management of this renowned restaurant chain explains why EatNSay became their preferred digital menu platform.",
      author: "EatNSay Team",
      date: "January 10, 2025",
      category: "Testimonial",
      readTime: "4 min read",
      image: "/api/placeholder/400/250"
    },
    {
      id: 4,
      title: "Digital Transformation Success: Annapurna Restaurant's Story",
      excerpt: "How this family-owned restaurant embraced technology and saw immediate improvements in customer satisfaction and operational efficiency.",
      author: "EatNSay Team",
      date: "January 8, 2025",
      category: "Success Story",
      readTime: "6 min read",
      image: "/api/placeholder/400/250"
    },
    {
      id: 5,
      title: "From Traditional to Digital: Hotel Vrindavan's Complete Makeover",
      excerpt: "A comprehensive look at how this heritage hotel successfully integrated EatNSay's solutions without losing its traditional appeal.",
      author: "Abhijit Chauhan",
      date: "January 5, 2025",
      category: "Case Study",
      readTime: "8 min read",
      image: "/api/placeholder/400/250"
    },
    {
      id: 6,
      title: "Maharaja Restaurant: Leading the Digital Revolution in Indian Dining",
      excerpt: "Explore how this premium restaurant set new standards in the industry by implementing innovative digital menu solutions.",
      author: "EatNSay Team",
      date: "January 3, 2025",
      category: "Innovation",
      readTime: "5 min read",
      image: "/api/placeholder/400/250"
    }
  ];

  const categories = ["All", "Success Story", "Case Study", "Testimonial", "Innovation"];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">EatNSay Blog</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Success stories, insights, and updates from the world of digital restaurant solutions
          </p>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-4 mb-12"
        >
          {categories.map((category, index) => (
            <button
              key={index}
              className={`px-6 py-2 rounded-full transition-colors ${
                index === 0 
                  ? "bg-blue-600 text-white" 
                  : "bg-white text-gray-600 hover:bg-blue-50 hover:text-blue-600"
              }`}
            >
              {category}
            </button>
          ))}
        </motion.div>

        {/* Blog Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden"
            >
              <div className="h-48 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                <div className="text-blue-600 text-center">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-white font-bold text-xl">E</span>
                  </div>
                  <p className="text-sm font-medium">EatNSay Blog</p>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm bg-blue-100 text-blue-600 px-3 py-1 rounded-full">
                    {post.category}
                  </span>
                  <span className="text-sm text-gray-500">{post.readTime}</span>
                </div>
                
                <h2 className="text-xl font-semibold text-gray-900 mb-3 line-clamp-2">
                  {post.title}
                </h2>
                
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {post.excerpt}
                </p>
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4" />
                    <span>{post.author}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>{post.date}</span>
                  </div>
                </div>
                
                <button className="flex items-center text-blue-600 font-medium hover:text-blue-700 transition-colors">
                  Read More
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Newsletter Signup */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-8 mt-16 text-white text-center"
        >
          <h2 className="text-2xl font-semibold mb-4">Stay Updated</h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Subscribe to our newsletter for the latest success stories, industry insights, and product updates
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 placeholder-gray-500"
            />
            <button className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              Subscribe
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}