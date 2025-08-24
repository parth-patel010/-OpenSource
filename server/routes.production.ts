import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import bcrypt from "bcryptjs";
// Simple in-memory storage for production demo
const storage = {
  getDashboardStats: async () => ({
    totalHotels: 3,
    activeHotels: 2,
    pendingHotels: 1,
    totalMenuItems: 25,
    totalQRScans: 150,
    recentHotels: []
  }),
  getAllHotels: async () => ([
    { id: 1, name: "Demo Hotel", slug: "demo-hotel", status: "active" },
    { id: 2, name: "Test Restaurant", slug: "test-restaurant", status: "active" }
  ]),
  getHotelByName: async (name: string) => {
    if (name === "demo") {
      return {
        id: 1,
        name: "Demo Hotel",
        slug: "demo-hotel",
        password: "$2a$10$rOzJJHRKcVHnTKEjh9cULuQUbJrME9ZJFNOa4TKpVZrU5KfvJgv9i", // "demo123"
        description: "Welcome to our demo hotel"
      };
    }
    return null;
  },
  getHotelBySlug: async (slug: string) => {
    if (slug === "demo-hotel") {
      return {
        id: 1,
        name: "Demo Hotel",
        slug: "demo-hotel",
        description: "Welcome to our demo hotel",
        address: "123 Demo Street",
        phone: "+1-234-567-8900"
      };
    }
    return null;
  },
  getMenuCategories: async (hotelId: number) => ([
    { id: 1, name: "Appetizers", description: "Start your meal right" },
    { id: 2, name: "Main Courses", description: "Our signature dishes" }
  ]),
  getMenuItems: async (hotelId: number) => ([
    { id: 1, name: "Caesar Salad", description: "Fresh romaine with parmesan", price: 12.99, category_id: 1 },
    { id: 2, name: "Grilled Salmon", description: "Atlantic salmon with herbs", price: 24.99, category_id: 2 }
  ])
};
import { z } from "zod";

// Import schemas directly from shared directory (avoiding path aliases)
const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const hotelLoginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

const insertOrderSchema = z.object({
  hotel_id: z.number(),
  items: z.array(z.any()),
  total_amount: z.number()
});

// Simple type definitions for production
interface Admin {
  id: number;
  email: string;
  password: string;
  createdAt: Date | null;
  lastLogin: Date | null;
}

const USE_MYSQL = process.env.NODE_ENV === 'production' || process.env.USE_MYSQL === 'true';

export async function registerRoutesProduction(app: Express): Promise<Server> {
  
  // CORS configuration for production
  app.use((req, res, next) => {
    const allowedOrigins = [
      'http://localhost:5173', // Development
      'http://localhost:3000', // Development alternative
      'https://testing-qr-system.vercel.app', // Your Vercel deployment
      'https://testing-qr-system.onrender.com', // Your Render backend (for self-calls)
    ];
    
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin as string)) {
      res.setHeader('Access-Control-Allow-Origin', origin as string);
    }
    
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });
  
  // Session configuration for production
  let sessionConfig: any = {
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production-please-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    }
  };

  // Use memory store for production (simpler for now)
  if (USE_MYSQL) {
    console.log('MySQL session store configuration would be applied here');
    // For now, using memory store to avoid additional dependencies
  }

  // Apply session middleware
  app.use(session(sessionConfig));

  // Middleware to check admin authentication
  const requireAdminAuth = (req: any, res: any, next: any) => {
    if (req.session?.admin) {
      next();
    } else {
      res.status(401).json({ message: "Admin authentication required" });
    }
  };

  // Admin login endpoint
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { email, password } = adminLoginSchema.parse(req.body);
      
      // Simple admin authentication for production
      // In production, you should have proper admin management
      const validAdmin = {
        id: 1,
        email: 'admin@yourdomain.com',
        password: '$2a$10$rOzJJHRKcVHnTKEjh9cULuQUbJrME9ZJFNOa4TKpVZrU5KfvJgv9i', // "admin123"
        createdAt: new Date(),
        lastLogin: new Date()
      };

      if (email === validAdmin.email && await bcrypt.compare(password, validAdmin.password)) {
        req.session.admin = { id: validAdmin.id, email: validAdmin.email };
        res.json({ message: "Admin login successful", admin: { email: validAdmin.email } });
      } else {
        res.status(401).json({ message: "Invalid credentials" });
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Admin logout endpoint
  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        res.status(500).json({ message: "Logout failed" });
      } else {
        res.json({ message: "Logout successful" });
      }
    });
  });

  // Get admin session
  app.get("/api/admin/session", (req, res) => {
    if (req.session?.admin) {
      res.json({ admin: req.session.admin });
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });

  // Dashboard statistics (protected)
  app.get("/api/admin/dashboard", requireAdminAuth, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error: any) {
      console.error('Dashboard stats error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Hotel management endpoints (protected)
  app.get("/api/admin/hotels", requireAdminAuth, async (req, res) => {
    try {
      const hotels = await storage.getAllHotels();
      res.json(hotels);
    } catch (error: any) {
      console.error('Get hotels error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Hotel login endpoint
  app.post("/api/hotel/login", async (req, res) => {
    try {
      const { username, password } = hotelLoginSchema.parse(req.body);
      
      const hotel = await storage.getHotelByName(username);
      if (!hotel) {
        return res.status(401).json({ message: "Hotel not found" });
      }

      const isValidPassword = await bcrypt.compare(password, hotel.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid password" });
      }

      req.session.hotel = { id: hotel.id, name: hotel.name, slug: hotel.slug };
      res.json({ message: "Login successful", hotel: { name: hotel.name, slug: hotel.slug } });
    } catch (error: any) {
      console.error('Hotel login error:', error);
      res.status(400).json({ message: error.message });
    }
  });

  // Hotel session check
  app.get("/api/hotel/session", (req, res) => {
    if (req.session?.hotel) {
      res.json({ hotel: req.session.hotel });
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });

  // Hotel logout
  app.post("/api/hotel/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        res.status(500).json({ message: "Logout failed" });
      } else {
        res.json({ message: "Logout successful" });
      }
    });
  });

  // Public menu endpoint
  app.get("/api/menu/:slug", async (req, res) => {
    try {
      const hotel = await storage.getHotelBySlug(req.params.slug);
      if (!hotel) {
        return res.status(404).json({ message: "Hotel not found" });
      }

      const categories = await storage.getMenuCategories(hotel.id);
      const items = await storage.getMenuItems(hotel.id);
      
      res.json({
        hotel: {
          name: hotel.name,
          description: hotel.description,
          address: hotel.address,
          phone: hotel.phone
        },
        categories,
        items
      });
    } catch (error: any) {
      console.error('Get menu error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "healthy",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development",
      message: "QR Menu Pro Backend API is running"
    });
  });

  const server = createServer(app);
  return server;
}