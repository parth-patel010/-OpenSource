import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import session from "express-session";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import { adminLoginSchema, hotelLoginSchema, insertOrderSchema, insertStaffNotificationSchema, type Admin } from "@shared/schema";


import "./types"; // Import session type declarations

// Utility function to generate unique slug
function generateUniqueSlug(baseName: string): string {
  // Generate base slug from name
  const baseSlug = baseName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();

  // Always use timestamp to ensure uniqueness due to cached plan issues
  return `${baseSlug}-${Date.now()}`;
}

const USE_MYSQL = process.env.USE_MYSQL === 'true';
const USE_POSTGRESQL = process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('postgresql');

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Session configuration based on environment
  let sessionConfig: any = {
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    }
  };

  // Initialize PostgreSQL database
  const { initDatabase } = await import('./db.js');
  await initDatabase();
  console.log('✅ PostgreSQL database initialized');
  
  // Use memory store for sessions (PostgreSQL deployment)
  console.log('📝 Using memory store for sessions (PostgreSQL deployment)');

  // Apply session middleware
  app.use(session(sessionConfig));

  // Middleware to check admin authentication
  const requireAdminAuth = (req: any, res: any, next: any) => {
    if (req.session?.admin) {
      next();
    } else {
      res.status(401).json({ message: "Authentication required" });
    }
  };

  // Middleware to check hotel authentication
  const requireHotelAuth = (req: any, res: any, next: any) => {
    console.log("Hotel auth check:", { 
      session: req.session, 
      hotel: req.session?.hotel,
      url: req.url
    });
    if (req.session?.hotel) {
      next();
    } else {
      res.status(401).json({ message: "Hotel authentication required" });
    }
  };

  // Admin login route
  app.post("/api/admin/login", async (req, res) => {
    try {
      const validation = adminLoginSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid input",
          errors: validation.error.errors 
        });
      }

      const { email, password } = validation.data;
      
      // Find admin by email
      const admin = await storage.getAdminByEmail(email);
      
      if (!admin) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check password
      const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
      
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Update last login
      await storage.updateAdminLastLogin(admin.id);

      // Store admin session
      req.session.admin = {
        id: admin.id,
        email: admin.email,
      };

      res.json({ 
        message: "Login successful",
        admin: {
          id: admin.id,
          email: admin.email,
        }
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin logout route
  app.post("/api/admin/logout", (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ message: "Could not log out" });
      }
      res.json({ message: "Logout successful" });
    });
  });









  // Check admin session route
  app.get("/api/admin/me", requireAdminAuth, async (req: any, res) => {
    try {
      const admin = await storage.getAdminById(req.session.admin.id);
      if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
      }
      
      res.json({
        id: admin.id,
        email: admin.email,
        lastLogin: admin.lastLogin,
      });
    } catch (error) {
      console.error("Get admin error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Dashboard API routes
  app.get("/api/admin/dashboard/stats", requireAdminAuth, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Dashboard stats error:", error);
      res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });

  // Hotels API routes
  app.get("/api/admin/hotels", requireAdminAuth, async (req, res) => {
    try {
      const hotels = await storage.getAllHotels();
      res.json(hotels);
    } catch (error) {
      console.error("Get hotels error:", error);
      res.status(500).json({ message: "Failed to fetch hotels" });
    }
  });

  app.get("/api/admin/hotels/:id", requireAdminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const hotel = await storage.getHotelById(id);
      
      if (!hotel) {
        return res.status(404).json({ message: "Hotel not found" });
      }
      
      res.json(hotel);
    } catch (error) {
      console.error("Get hotel error:", error);
      res.status(500).json({ message: "Failed to fetch hotel" });
    }
  });

  app.post("/api/admin/hotels", requireAdminAuth, async (req, res) => {
    try {
      // Hash the password before storing
      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      
      // Generate unique slug from hotel name
      const slug = generateUniqueSlug(req.body.name);
      
      // Generate menu URL from slug
      const menuUrl = `/${slug}/menu`;
      
      const hotelData = {
        name: req.body.name,
        slug: slug,
        password: hashedPassword,
        address: req.body.address || null,
        phone: req.body.phone || null,
        email: req.body.email || null,
        website: req.body.website || null,
        description: req.body.description || null,
        menu_url: menuUrl,
        status: req.body.status || 'pending'
      };
      
      console.log('Hotel data being sent to storage:', hotelData);
      const hotel = await storage.createHotel(hotelData);
      res.status(201).json(hotel);
    } catch (error) {
      console.error("Create hotel error:", error);
      res.status(500).json({ message: "Failed to create hotel" });
    }
  });

  app.put("/api/admin/hotels/:id", requireAdminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const hotel = await storage.updateHotel(id, req.body);
      res.json(hotel);
    } catch (error) {
      console.error("Update hotel error:", error);
      res.status(500).json({ message: "Failed to update hotel" });
    }
  });

  app.delete("/api/admin/hotels/:id", requireAdminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteHotel(id);
      res.json({ message: "Hotel deleted successfully" });
    } catch (error) {
      console.error("Delete hotel error:", error);
      res.status(500).json({ message: "Failed to delete hotel" });
    }
  });

  // Update hotel password (admin)  
  app.patch("/api/admin/hotels/:id/password", requireAdminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { password } = req.body;
      
      if (!password || password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters long" });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      await storage.updateHotelPassword(id, hashedPassword);
      
      res.json({ message: "Hotel password updated successfully" });
    } catch (error) {
      console.error("Update hotel password error:", error);
      res.status(500).json({ message: "Failed to update hotel password" });
    }
  });

  // Update hotel status (admin)  
  app.patch("/api/admin/hotels/:id/status", requireAdminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status || !['active', 'inactive', 'pending'].includes(status)) {
        return res.status(400).json({ message: "Invalid status. Must be 'active', 'inactive', or 'pending'" });
      }
      
      await storage.updateHotel(id, { status, updated_at: new Date() });
      
      res.json({ message: "Hotel status updated successfully" });
    } catch (error) {
      console.error("Update hotel status error:", error);
      res.status(500).json({ message: "Failed to update hotel status" });
    }
  });

  // Public Hotel Registration Route
  app.post("/api/hotel/register", async (req, res) => {
    try {
      // Import the zod for validation
      const { z } = await import("zod");
      
      // Create validation schema for public hotel registration (without slug)
      const hotelRegistrationSchema = z.object({
        name: z.string().min(1, "Hotel name is required"),
        password: z.string().min(6, "Password must be at least 6 characters"),
        address: z.string().min(1, "Address is required"),
        phone: z.string().regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
        email: z.string().email("Please enter a valid email"),
        website: z.string().optional().refine(val => !val || val === "" || z.string().url().safeParse(val).success, "Please enter a valid URL or leave empty"),
        description: z.string().optional(),
        status: z.enum(['active', 'inactive', 'pending']).default('active'),
      });
      
      const validation = hotelRegistrationSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid input",
          errors: validation.error.errors 
        });
      }

      const data = validation.data;
      
      // Check if phone number already exists
      const existingHotel = await storage.getHotelByPhone(data.phone);
      if (existingHotel) {
        return res.status(400).json({ 
          message: "Phone number already exists. Please use a different phone number." 
        });
      }
      
      // Generate unique slug with timestamp to avoid duplicates
      const uniqueSlug = generateUniqueSlug(data.name);
      
      // Hash the password before storing
      const hashedPassword = await bcrypt.hash(data.password, 10);
      
      // Generate menu URL from unique slug
      const menuUrl = `/${uniqueSlug}/menu`;
      
      const hotelData = {
        ...data,
        slug: uniqueSlug,
        password: hashedPassword,
        menu_url: menuUrl,
        status: 'active' as const,
        total_views: 0,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      const hotel = await storage.createHotel(hotelData);
      
      // Create session for the new hotel (auto-login after registration)
      (req.session as any).hotel = {
        id: hotel.id,
        name: hotel.name,
        slug: hotel.slug,
      };

      // Send notification to admin about new hotel registration
      if (!global.adminNotifications) {
        global.adminNotifications = [];
      }
      
      const notification = {
        id: Date.now().toString(),
        hotelSlug: hotel.slug,
        type: 'hotel_registration',
        title: 'New Hotel Registration',
        message: `${hotel.name} has registered and is now active`,
        timestamp: new Date(),
        read: false
      };
      
      global.adminNotifications.unshift(notification);
      
      // Keep only latest 50 notifications
      if (global.adminNotifications.length > 50) {
        global.adminNotifications = global.adminNotifications.slice(0, 50);
      }

      console.log(`🏨 New hotel registered: ${hotel.name} (${hotel.slug})`);
      console.log(`📧 Admin notification created for new registration`);
      
      res.status(201).json({
        message: "Hotel registered successfully",
        hotel: {
          id: hotel.id,
          name: hotel.name,
          slug: hotel.slug,
          menu_url: hotel.menu_url,
          status: hotel.status
        }
      });
    } catch (error) {
      console.error("Hotel registration error:", error);
      res.status(500).json({ message: "Failed to register hotel" });
    }
  });

  // Hotel Authentication Routes
  app.post("/api/hotel/login", async (req, res) => {
    try {
      const validation = hotelLoginSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid input",
          errors: validation.error.errors 
        });
      }

      const { phone, password } = validation.data;
      
      // Find hotel by phone number
      const hotel = await storage.getHotelByPhone(phone);
      
      if (!hotel) {
        return res.status(401).json({ message: "Invalid phone number or password" });
      }

      // Check hotel status
      if (hotel.status === 'inactive') {
        return res.status(403).json({ 
          message: "Your subscription has expired. Please contact support to reactivate your EatnSay Digital Menu.",
          status: 'inactive'
        });
      }

      // Check if pending hotel trial has expired (3 days from registration)
      if (hotel.status === 'pending') {
        const registrationDate = new Date(hotel.created_at);
        const currentDate = new Date();
        const daysDifference = Math.floor((currentDate.getTime() - registrationDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDifference >= 3) {
          // Auto-expire the trial
          await storage.updateHotel(hotel.id, { status: 'inactive' });
          return res.status(403).json({ 
            message: "Your Free Trial of 3 Days has expired. Please purchase subscription to continue using EatnSay Digital Menu.",
            status: 'trial_expired'
          });
        }
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, hotel.password);
      
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid phone number or password" });
      }

      // Create session
      (req.session as any).hotel = {
        id: hotel.id,
        name: hotel.name,
        slug: hotel.slug,
      };

      // Force session save
      req.session.save((err: any) => {
        if (err) {
          console.error('Session save error:', err);
          return res.status(500).json({ message: "Session save failed" });
        }
        
        console.log("Hotel login successful - session saved:", {
          sessionId: req.sessionID,
          hotel: req.session.hotel
        });
        
        res.json({
          message: "Login successful",
          hotel: {
            id: hotel.id,
            name: hotel.name,
            slug: hotel.slug,
            menu_url: hotel.menu_url
          }
        });
      });
    } catch (error) {
      console.error("Hotel login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Hotel logout route
  app.post("/api/hotel/logout", (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ message: "Could not log out" });
      }
      res.json({ message: "Logout successful" });
    });
  });

  // Check hotel session route
  app.get("/api/hotel/me", async (req: any, res) => {
    try {
      console.log("Hotel me endpoint - session data:", { 
        sessionId: req.sessionID,
        hotel: req.session?.hotel,
        hasSession: !!req.session,
        sessionKeys: req.session ? Object.keys(req.session) : []
      });
      
      if (!req.session?.hotel) {
        return res.status(401).json({ message: "Hotel authentication required" });
      }
      
      const hotel = await storage.getHotelById(req.session.hotel.id);
      if (!hotel) {
        return res.status(404).json({ message: "Hotel not found" });
      }
      
      // Calculate trial days remaining if status is pending
      let trialDaysRemaining = null;
      if (hotel.status === 'pending') {
        const createdAt = new Date(hotel.created_at);
        const today = new Date();
        const diffTime = today.getTime() - createdAt.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        trialDaysRemaining = Math.max(0, 3 - diffDays);
      }

      res.json({
        id: hotel.id,
        name: hotel.name,
        slug: hotel.slug,
        email: hotel.email,
        phone: hotel.phone,
        website: hotel.website,
        description: hotel.description,
        address: hotel.address,
        menu_url: hotel.menu_url,
        status: hotel.status,
        trialDaysRemaining,
        template_theme: hotel.template_theme,
        template_colors: hotel.template_colors,
        payment_mode: hotel.payment_mode,
        payment_gateway_active: hotel.payment_gateway_active,
        gst_enabled: hotel.gst_enabled,
        gst_percentage: hotel.gst_percentage
      });
    } catch (error) {
      console.error("Get hotel error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Hotel dashboard statistics
  app.get("/api/hotel/dashboard/stats", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      const stats = await storage.getHotelDashboardStats(hotelId);
      res.json(stats);
    } catch (error) {
      console.error("Hotel dashboard stats error:", error);
      res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });

  // Update hotel template
  app.post('/api/hotel/update-template', requireHotelAuth, async (req: any, res) => {
    try {
      const hotel = req.session.hotel;
      const { template_theme, template_colors } = req.body;
      
      console.log('Updating template for hotel:', hotel.id);
      console.log('Template data:', {
        template_theme,
        template_colors: template_colors ? JSON.stringify(template_colors) : null
      });
      
      const updatedHotel = await storage.updateHotel(hotel.id, {
        template_theme,
        template_colors: template_colors ? JSON.stringify(template_colors) : null
      });
      
      console.log('Template updated successfully:', updatedHotel);
      res.json({ 
        message: 'Template updated successfully', 
        template_theme: updatedHotel.template_theme,
        template_colors: updatedHotel.template_colors
      });
    } catch (error) {
      console.error('Error updating template:', error);
      res.status(500).json({ error: 'Failed to update template' });
    }
  });

  // Hotel menu categories
  app.get("/api/hotel/categories", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      const categories = await storage.getMenuCategoriesByHotel(hotelId);
      res.json(categories);
    } catch (error) {
      console.error("Get categories error:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Create new menu category
  app.post("/api/hotel/categories", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      const { name, description } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ message: "Category name is required" });
      }
      
      // Get current categories to determine sort order
      const existingCategories = await storage.getMenuCategoriesByHotel(hotelId);
      const sortOrder = existingCategories.length + 1;
      
      const categoryData = {
        hotel_id: hotelId,
        name: name.trim(),
        description: description?.trim() || "",
        sort_order: sortOrder
      };
      
      const category = await storage.createMenuCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      console.error("Create category error:", error);
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  // Update menu category
  app.patch("/api/hotel/categories/:id", requireHotelAuth, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const { name, description } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ message: "Category name is required" });
      }
      
      const categoryData = {
        name: name.trim(),
        description: description?.trim() || ""
      };
      
      const updatedCategory = await storage.updateMenuCategory(id, categoryData);
      res.json(updatedCategory);
    } catch (error) {
      console.error("Update category error:", error);
      res.status(500).json({ message: "Failed to update category" });
    }
  });

  // Hotel menu items
  app.get("/api/hotel/menu-items", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      const items = await storage.getMenuItemsByHotel(hotelId);
      res.json(items);
    } catch (error) {
      console.error("Get menu items error:", error);
      res.status(500).json({ message: "Failed to fetch menu items" });
    }
  });



  // Duplicate route removed - using the more comprehensive category creation route above

  // Create menu item
  app.post("/api/hotel/menu-items", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      const itemData = {
        ...req.body,
        hotel_id: hotelId
      };
      
      const item = await storage.createMenuItem(itemData);
      res.status(201).json(item);
    } catch (error) {
      console.error("Create menu item error:", error);
      res.status(500).json({ message: "Failed to create menu item" });
    }
  });

  // Update menu item
  app.patch("/api/hotel/menu-items/:id", requireHotelAuth, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const { name, description, price, category_id, veg_type } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ message: "Item name is required" });
      }
      
      if (!price || isNaN(parseFloat(price))) {
        return res.status(400).json({ message: "Valid price is required" });
      }
      
      if (!category_id || isNaN(parseInt(category_id))) {
        return res.status(400).json({ message: "Valid category ID is required" });
      }
      
      // Validate veg_type if provided
      if (veg_type && !['veg', 'non-veg', 'semi-veg'].includes(veg_type)) {
        return res.status(400).json({ message: "Invalid food type. Must be 'veg', 'non-veg', or 'semi-veg'" });
      }
      
      const itemData = {
        name: name.trim(),
        description: description?.trim() || "",
        price: parseFloat(price),
        category_id: parseInt(category_id),
        veg_type: veg_type || "veg"
      };
      
      const updatedItem = await storage.updateMenuItem(id, itemData);
      res.json(updatedItem);
    } catch (error) {
      console.error("Update menu item error:", error);
      res.status(500).json({ message: "Failed to update menu item" });
    }
  });

  // Delete menu item
  app.delete("/api/hotel/menu-items/:id", requireHotelAuth, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteMenuItem(id);
      res.json({ message: "Menu item deleted successfully" });
    } catch (error) {
      console.error("Delete menu item error:", error);
      res.status(500).json({ message: "Failed to delete menu item" });
    }
  });

  // Delete menu category
  app.delete("/api/hotel/categories/:id", requireHotelAuth, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteMenuCategory(id);
      res.json({ message: "Category deleted successfully" });
    } catch (error) {
      console.error("Delete category error:", error);
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Clear all template data (categories and items)
  app.delete("/api/hotel/clear-template", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      
      // Get all categories for this hotel
      const categories = await storage.getMenuCategoriesByHotel(hotelId);
      
      // Delete all items and categories
      for (const category of categories) {
        await storage.deleteMenuCategory(category.id);
      }
      
      res.json({ message: "Template cleared successfully" });
    } catch (error) {
      console.error("Clear template error:", error);
      res.status(500).json({ message: "Failed to clear template" });
    }
  });

  // Hotel order routes - MUST come before the general :slug route
  app.get("/api/hotel/orders", requireHotelAuth, async (req, res) => {
    try {
      const hotelId = req.session?.hotel?.id;
      if (!hotelId) {
        return res.status(401).json({ message: "Hotel session not found" });
      }
      
      console.log("Fetching orders for hotel ID:", hotelId);
      const orders = await storage.getOrdersByHotel(hotelId);
      console.log("Found orders:", orders.length);
      res.json(orders);
    } catch (error) {
      console.error("Get hotel orders error:", error);
      res.status(500).json({ message: "Failed to fetch orders", error: error.message });
    }
  });

  app.post("/api/hotel/orders/:id/status", requireHotelAuth, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status || !['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const order = await storage.updateOrderStatus(orderId, status);
      res.json(order);
    } catch (error) {
      console.error("Update order status error:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // Get mergeable orders (orders from same customer within 30 minutes)
  app.get("/api/hotel/orders/mergeable", requireHotelAuth, async (req, res) => {
    try {
      const hotelId = req.session?.hotel?.id;
      if (!hotelId) {
        return res.status(401).json({ message: "Hotel session not found" });
      }
      
      console.log("Fetching mergeable orders for hotel ID:", hotelId);
      
      // Get all pending orders from the last 30 minutes
      const thirtyMinutesAgo = new Date(Date.now() - (30 * 60 * 1000));
      const allOrders = await storage.getOrdersByHotel(hotelId);
      
      // Filter orders that are pending and within the last 30 minutes
      const recentPendingOrders = allOrders.filter(order => 
        order.status === 'pending' && 
        new Date(order.created_at) > thirtyMinutesAgo &&
        order.customer_phone // Only include orders with phone numbers
      );
      
      // Group orders by customer (name + phone)
      const customerGroups: { [key: string]: any[] } = {};
      recentPendingOrders.forEach(order => {
        const key = `${order.customer_name.toLowerCase()}-${order.customer_phone}`;
        if (!customerGroups[key]) {
          customerGroups[key] = [];
        }
        customerGroups[key].push(order);
      });
      
      // Only return groups with more than one order (mergeable)
      const mergeableOrders = Object.values(customerGroups)
        .filter(group => group.length > 1)
        .flat();
      
      console.log("Found mergeable orders:", mergeableOrders.length);
      res.json(mergeableOrders);
    } catch (error) {
      console.error("Get mergeable orders error:", error);
      res.status(500).json({ message: "Failed to fetch mergeable orders", error: error.message });
    }
  });

  // Merge orders endpoint for hotel admins
  app.post("/api/hotel/orders/merge", requireHotelAuth, async (req, res) => {
    try {
      const hotelId = req.session?.hotel?.id;
      if (!hotelId) {
        return res.status(401).json({ message: "Hotel session not found" });
      }
      
      const { order_ids } = req.body;
      
      if (!order_ids || !Array.isArray(order_ids) || order_ids.length < 2) {
        return res.status(400).json({ message: "At least 2 order IDs are required to merge" });
      }
      
      console.log("Merging orders:", order_ids);
      
      // Get the orders to merge
      const ordersToMerge = [];
      for (const orderId of order_ids) {
        const order = await storage.getOrderById(orderId);
        if (!order || order.hotel_id !== hotelId) {
          return res.status(404).json({ message: `Order ${orderId} not found or not owned by this hotel` });
        }
        if (order.status !== 'pending') {
          return res.status(400).json({ message: `Order ${orderId} is not in pending status and cannot be merged` });
        }
        ordersToMerge.push(order);
      }
      
      // Ensure all orders are from the same customer
      const firstOrder = ordersToMerge[0];
      const allSameCustomer = ordersToMerge.every(order => 
        order.customer_name.toLowerCase() === firstOrder.customer_name.toLowerCase() &&
        order.customer_phone === firstOrder.customer_phone
      );
      
      if (!allSameCustomer) {
        return res.status(400).json({ message: "All orders must be from the same customer to merge" });
      }
      
      // Calculate total amount
      const totalAmount = ordersToMerge.reduce((sum, order) => sum + parseFloat(order.total_amount.toString()), 0);
      
      // Create a new consolidated order
      const consolidatedOrderData = {
        hotel_id: hotelId,
        customer_name: firstOrder.customer_name,
        customer_phone: firstOrder.customer_phone,
        table_number: firstOrder.table_number,
        total_amount: totalAmount,
        status: 'pending',
        notes: `Merged from orders: ${order_ids.map(id => `#${id}`).join(', ')}`,
        payment_method: firstOrder.payment_method,
        payment_status: firstOrder.payment_status,
        items: [] // Will be populated below
      };
      
      // Collect all items from orders to merge
      const allItems = [];
      for (const order of ordersToMerge) {
        if (order.items && order.items.length > 0) {
          allItems.push(...order.items.map((item: any) => ({
            menu_item_id: item.menu_item_id,
            quantity: item.quantity,
            price: item.unit_price,
            unit_price: item.unit_price,
            total_price: item.total_price,
            special_instructions: item.special_instructions
          })));
        }
      }
      
      consolidatedOrderData.items = allItems;
      
      // Create the consolidated order
      const consolidatedOrder = await storage.createOrder(consolidatedOrderData);
      
      // Delete the original orders
      for (const orderId of order_ids) {
        await storage.deleteOrder(orderId);
      }
      
      console.log("Orders merged successfully into order:", consolidatedOrder.id);
      res.json({ 
        message: "Orders merged successfully", 
        mergedOrder: consolidatedOrder,
        originalOrderIds: order_ids
      });
    } catch (error) {
      console.error("Merge orders error:", error);
      res.status(500).json({ message: "Failed to merge orders", error: error.message });
    }
  });

  // Hotel settings update route
  app.patch("/api/hotel/update-settings", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      const { name, slug, email, phone, website, description } = req.body;
      
      // Validation
      if (!name || !name.trim()) {
        return res.status(400).json({ message: "Hotel name is required" });
      }
      
      if (!slug || !slug.trim()) {
        return res.status(400).json({ message: "URL slug is required" });
      }
      
      if (!email || !email.trim()) {
        return res.status(400).json({ message: "Email is required" });
      }
      
      if (!phone || !phone.trim()) {
        return res.status(400).json({ message: "Phone number is required" });
      }
      
      // Validate phone number format
      if (!/^\d{10}$/.test(phone.replace(/\s+/g, ''))) {
        return res.status(400).json({ message: "Phone number must be exactly 10 digits" });
      }
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Please enter a valid email address" });
      }
      
      // Check if phone number is already used by another hotel
      const cleanPhone = phone.replace(/\s+/g, '');
      try {
        const existingHotelWithPhone = await storage.getHotelByPhone(cleanPhone);
        if (existingHotelWithPhone && existingHotelWithPhone.id !== hotelId) {
          return res.status(400).json({ message: "This phone number is already registered with another hotel" });
        }
      } catch (error) {
        console.error("Error checking phone uniqueness:", error);
        // Continue with update if phone check fails
      }
      
      // Generate the full slug with unique ID
      const currentHotel = await storage.getHotelById(hotelId);
      const currentSlugParts = currentHotel.slug.split('--');
      const uniqueId = currentSlugParts[1] || Date.now().toString();
      const fullSlug = `${slug}--${uniqueId}`;
      
      // Prepare update data
      const updateData = {
        name: name.trim(),
        slug: fullSlug,
        email: email.trim(),
        phone: phone.replace(/\s+/g, ''),
        website: website?.trim() || null,
        description: description?.trim() || null,
      };
      
      // Update hotel in database
      const updatedHotel = await storage.updateHotel(hotelId, updateData);
      
      // Update session with new data
      req.session.hotel = {
        ...req.session.hotel,
        name: updatedHotel.name,
        slug: updatedHotel.slug
      };
      
      res.json({ 
        message: "Hotel settings updated successfully",
        hotel: updatedHotel
      });
    } catch (error) {
      console.error("Update hotel settings error:", error);
      res.status(500).json({ message: "Failed to update hotel settings" });
    }
  });

  // Hotel GST settings update route
  app.patch("/api/hotel/update-gst", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      const { gst_enabled, gst_percentage } = req.body;
      
      // Validation
      if (typeof gst_enabled !== 'boolean') {
        return res.status(400).json({ message: "GST enabled status is required" });
      }
      
      if (gst_enabled) {
        if (typeof gst_percentage !== 'number' || gst_percentage <= 0 || gst_percentage > 100) {
          return res.status(400).json({ message: "GST percentage must be between 1% and 100%" });
        }
      }
      
      // Prepare update data
      const updateData = {
        gst_enabled,
        gst_percentage: gst_enabled ? gst_percentage : 0,
      };
      
      // Update hotel GST settings in database
      const updatedHotel = await storage.updateHotel(hotelId, updateData);
      
      res.json({ 
        message: "GST settings updated successfully",
        hotel: updatedHotel
      });
    } catch (error) {
      console.error("Update GST settings error:", error);
      res.status(500).json({ message: "Failed to update GST settings" });
    }
  });

  // Hotel feedback routes (protected) - MUST come before parameterized routes
  app.get("/api/hotel/feedback", requireHotelAuth, async (req: any, res) => {
    try {
      console.log("FEEDBACK ROUTE HIT - Starting processing");
      const hotelId = req.session.hotel.id;
      console.log(`FEEDBACK ROUTE - Fetching feedback for hotel ID: ${hotelId}`);
      
      if (!hotelId) {
        console.error("FEEDBACK ROUTE - No hotel ID found in session");
        return res.status(401).json({ message: "Hotel authentication required" });
      }
      
      console.log("FEEDBACK ROUTE - About to call getFeedbackByHotel");
      const feedback = await storage.getFeedbackByHotel(hotelId);
      console.log(`FEEDBACK ROUTE - Found ${feedback.length} feedback items for hotel ${hotelId}`);
      console.log('FEEDBACK ROUTE - Feedback data:', JSON.stringify(feedback, null, 2));
      
      res.json(feedback);
    } catch (error) {
      console.error("FEEDBACK ROUTE - Get hotel feedback error:", error);
      res.status(500).json({ message: "Failed to fetch feedback" });
    }
  });

  app.get("/api/hotel/feedback/stats", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      const stats = await storage.getFeedbackStats(hotelId);
      res.json(stats);
    } catch (error) {
      console.error("Get feedback stats error:", error);
      res.status(500).json({ message: "Failed to fetch feedback statistics" });
    }
  });

  // Hotel data route (protected) - MUST come after specific routes
  app.get("/api/hotel/:slug", requireHotelAuth, async (req, res) => {
    try {
      const slug = req.params.slug;
      const hotel = await storage.getHotelBySlug(slug);
      
      if (!hotel) {
        return res.status(404).json({ message: "Hotel not found" });
      }
      
      // Verify this hotel owns this session
      if ((req.session as any).hotel.id !== hotel.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(hotel);
    } catch (error) {
      console.error("Get hotel data error:", error);
      res.status(500).json({ message: "Failed to fetch hotel data" });
    }
  });

  // Public menu route for customers
  app.get("/api/menu/:slug", async (req, res) => {
    try {
      const slug = req.params.slug;
      
      // Try to find hotel by slug first
      let hotel = await storage.getHotelBySlug(slug);
      
      // If not found by slug, try by name (for backward compatibility)
      if (!hotel) {
        const decodedSlug = decodeURIComponent(slug);
        hotel = await storage.getHotelByName(decodedSlug);
      }
      
      if (!hotel) {
        return res.status(404).json({ message: "Hotel not found" });
      }

      // Check hotel status
      if (hotel.status === 'inactive') {
        return res.status(403).json({ 
          message: 'Hotel subscription expired', 
          status: 'inactive',
          hotel: { name: hotel.name, slug: hotel.slug }
        });
      }

      // Check if pending hotel trial has expired (3 days from registration)
      if (hotel.status === 'pending') {
        const registrationDate = new Date(hotel.created_at);
        const currentDate = new Date();
        const daysDifference = Math.floor((currentDate.getTime() - registrationDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDifference >= 3) {
          // Auto-expire the trial
          await storage.updateHotel(hotel.id, { status: 'inactive' });
          return res.status(403).json({ 
            message: 'Free trial expired', 
            status: 'trial_expired',
            hotel: { name: hotel.name, slug: hotel.slug }
          });
        }
        
        // Return remaining trial days
        const remainingDays = 3 - daysDifference;
        hotel.trialDaysRemaining = remainingDays;
      }

      // Track menu visit
      try {
        const userAgent = req.headers['user-agent'] || '';
        const ipAddress = req.ip || req.connection.remoteAddress || '';
        await storage.trackMenuVisit(hotel.id, userAgent, ipAddress);
      } catch (visitError) {
        console.error('Error tracking visit:', visitError);
        // Continue without failing the request
      }
      
      // Get menu data
      const [categories, menuItems] = await Promise.all([
        storage.getMenuCategoriesByHotel(hotel.id),
        storage.getMenuItemsByHotel(hotel.id)
      ]);

      res.json({
        hotel: {
          id: hotel.id,
          name: hotel.name,
          slug: hotel.slug,
          address: hotel.address,
          phone: hotel.phone,
          description: hotel.description,
          template_theme: hotel.template_theme,
          template_colors: hotel.template_colors,
          status: hotel.status,
          trialDaysRemaining: hotel.trialDaysRemaining,
          gst_enabled: hotel.gst_enabled || false,
          gst_percentage: hotel.gst_percentage || 0
        },
        categories,
        menuItems,
        hasTemplate: categories.length > 0
      });
    } catch (error) {
      console.error("Get public menu error:", error);
      res.status(500).json({ message: "Failed to fetch menu data" });
    }
  });

  // Check customer feedback history before order
  app.post("/api/orders/check-customer", async (req, res) => {
    try {
      const { customer_name, customer_phone, hotel_id } = req.body;
      
      if (!customer_name || !hotel_id) {
        return res.status(400).json({ message: "Customer name and hotel ID are required" });
      }

      // Check if customer exists
      const customerInfo = await storage.checkCustomerExists(customer_name, hotel_id);
      
      // Also check for pending orders for this customer
      const pendingOrders = await storage.getPendingOrdersByCustomer(customer_name, customer_phone, hotel_id);
      
      if (customerInfo.exists && customerInfo.hasPhone) {
        // Customer exists with phone, check if phone matches
        if (customer_phone && customerInfo.phone === customer_phone) {
          // Phone matches, get feedback history
          const feedbackHistory = await storage.getCustomerFeedbackHistory(customer_name, customer_phone, hotel_id);
          
          if (pendingOrders.length > 0) {
            return res.json({
              status: "returning_customer_with_pending_orders",
              feedbackHistory,
              pendingOrders,
              message: "Welcome back! You have pending orders that can be combined with your new order."
            });
          } else if (feedbackHistory.length > 0) {
            return res.json({
              status: "returning_customer_with_feedback",
              feedbackHistory,
              message: "Welcome back! Here's your previous feedback with us."
            });
          } else {
            return res.json({
              status: "returning_customer_no_feedback",
              feedbackHistory: [],
              message: "Welcome back! We look forward to your feedback after this order."
            });
          }
        } else if (customer_phone && customerInfo.phone !== customer_phone) {
          // Phone doesn't match, customer can proceed with new phone
          return res.json({
            status: "new_phone_for_existing_customer",
            message: "Customer name exists with different phone. Proceeding with order."
          });
        } else {
          // No phone provided but customer exists with phone
          return res.json({
            status: "existing_customer_needs_phone",
            message: "Please provide your phone number to continue.",
            existingPhone: customerInfo.phone
          });
        }
      } else if (customerInfo.exists && !customerInfo.hasPhone) {
        // Customer exists but no phone on record, get feedback by name only
        const feedbackHistory = await storage.getCustomerFeedbackByName(customer_name, hotel_id);
        
        if (pendingOrders.length > 0) {
          return res.json({
            status: "existing_customer_with_pending_orders",
            feedbackHistory,
            pendingOrders,
            message: "Welcome back! You have pending orders that can be combined with your new order."
          });
        } else {
          return res.json({
            status: "existing_customer_can_add_phone",
            feedbackHistory,
            message: "Welcome back! You can now add your phone number for future orders."
          });
        }
      } else {
        // New customer, but check for pending orders by phone if provided
        if (customer_phone && pendingOrders.length > 0) {
          return res.json({
            status: "new_customer_with_pending_orders",
            pendingOrders,
            message: "You have pending orders that can be combined with your new order."
          });
        } else {
          return res.json({
            status: "new_customer",
            message: "Welcome! This appears to be your first order with us."
          });
        }
      }
    } catch (error) {
      console.error("Check customer error:", error);
      res.status(500).json({ message: "Failed to check customer information" });
    }
  });

  // Public order submission route (for customers)
  app.post("/api/orders", async (req, res) => {
    try {
      console.log("Order submission request body:", JSON.stringify(req.body, null, 2));
      
      const validation = insertOrderSchema.safeParse(req.body);
      
      if (!validation.success) {
        console.log("Order validation failed:", validation.error.errors);
        return res.status(400).json({ 
          message: "Invalid order data",
          errors: validation.error.errors 
        });
      }

      console.log("Creating order with data:", validation.data);
      
      // Handle order consolidation if requested
      let consolidatedOrderId = null;
      if (validation.data.consolidate_with_orders && validation.data.consolidate_with_orders.length > 0) {
        // Consolidate the new order with existing pending orders
        consolidatedOrderId = await storage.consolidateOrders(validation.data, validation.data.consolidate_with_orders);
        console.log("Order consolidated with ID:", consolidatedOrderId);
      } else {
        // Create new order normally
        consolidatedOrderId = (await storage.createOrder(validation.data)).id;
        console.log("Order created successfully with ID:", consolidatedOrderId);
      }
      
      // Get the final order to return
      const order = await storage.getOrderById(consolidatedOrderId);
      console.log("Final order:", order);
      
      // Broadcast new order to hotel admin via WebSocket
      if (typeof global.broadcastToHotel === 'function') {
        global.broadcastToHotel(order.hotel_id, {
          type: 'new_order',
          order: order,
          message: `🍽️ New order from ${order.customer_name} - Table ${order.table_number}`
        });
      }
      
      res.json(order);
    } catch (error) {
      console.error("Create order error:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Search orders by customer name and phone (public) - must come before :orderId route
  app.get("/api/orders/search", async (req, res) => {
    try {
      const { customer_name, customer_phone, hotel_id } = req.query;
      
      if (!customer_name || !customer_phone || !hotel_id) {
        return res.status(400).json({ message: "Customer name, phone number, and hotel ID are required" });
      }

      const orders = await storage.searchOrdersByCustomerNameAndPhone(String(customer_name), String(customer_phone), parseInt(String(hotel_id)));
      res.json(orders);
    } catch (error) {
      console.error("Search orders error:", error);
      res.status(500).json({ message: "Failed to search orders" });
    }
  });

  // Check for recent orders (last 1 hour) for bill merging
  app.post("/api/orders/check-recent", async (req, res) => {
    try {
      const { customer_name, customer_phone, hotel_id } = req.body;
      
      if (!customer_name || !customer_phone || !hotel_id) {
        return res.status(400).json({ message: "Customer name, phone number, and hotel ID are required" });
      }
      
      // Get orders from last 1 hour for this customer
      const recentOrders = await storage.getRecentOrdersByCustomer(customer_name, customer_phone, hotel_id, 1); // 1 hour
      
      res.json({
        hasRecentOrders: recentOrders.length > 0,
        recentOrders: recentOrders,
        canMerge: recentOrders.some(order => order.status === 'pending')
      });
    } catch (error) {
      console.error("Recent orders check error:", error);
      res.status(500).json({ message: "Failed to check recent orders" });
    }
  });

  // Public order status route (for customers to check order status)
  app.get("/api/orders/:orderId", async (req, res) => {
    try {
      const orderId = parseInt(req.params.orderId);
      
      // Check if orderId is valid
      if (isNaN(orderId)) {
        return res.status(400).json({ message: "Invalid order ID" });
      }
      
      const order = await storage.getOrderById(orderId);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.json(order);
    } catch (error) {
      console.error("Get order error:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });



  // Public feedback routes (for customers)
  app.get("/api/feedback/order/:orderId", async (req, res) => {
    try {
      const orderId = parseInt(req.params.orderId);
      const feedback = await storage.getFeedbackByOrder(orderId);
      res.json(feedback);
    } catch (error) {
      console.error("Get order feedback error:", error);
      res.status(500).json({ message: "Failed to fetch order feedback" });
    }
  });

  app.post("/api/feedback", async (req, res) => {
    try {
      console.log('Received feedback request body:', JSON.stringify(req.body, null, 2));
      
      const { order_id, hotel_id, customer_name, customer_phone, rating, feedback_text, order_items_feedback } = req.body;
      
      console.log('Extracted values:', {
        order_id, hotel_id, customer_name, customer_phone, rating, feedback_text, order_items_feedback
      });
      
      if (!order_id || !hotel_id || !rating) {
        return res.status(400).json({ message: "Order ID, Hotel ID, and rating are required" });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: "Rating must be between 1 and 5" });
      }

      const feedbackData = {
        order_id,
        hotel_id,
        customer_name: customer_name || null,
        customer_phone: customer_phone || null,
        rating,
        feedback_text: feedback_text || null,
        order_items_feedback: order_items_feedback ? JSON.stringify(order_items_feedback) : null
      };

      console.log('Final feedback data before storage:', JSON.stringify(feedbackData, null, 2));

      const feedback = await storage.createFeedback(feedbackData);
      res.status(201).json({ message: "Feedback submitted successfully", feedback });
    } catch (error) {
      console.error("Create feedback error:", error);
      res.status(500).json({ message: "Failed to submit feedback" });
    }
  });







  // Notification API endpoint
  app.post("/api/notifications/send", async (req, res) => {
    try {
      const { hotelSlug, message, type } = req.body;
      
      if (!hotelSlug || !message || !type) {
        return res.status(400).json({ 
          message: "Missing required fields: hotelSlug, message, type" 
        });
      }

      // Log the notification for debugging
      console.log(`Notification received from hotel ${hotelSlug}:`, {
        message,
        type,
        timestamp: new Date().toISOString()
      });

      // Store notification for the specific hotel (in memory for now)
      if (!global.hotelNotifications) {
        global.hotelNotifications = {};
      }
      
      if (!global.hotelNotifications[hotelSlug]) {
        global.hotelNotifications[hotelSlug] = [];
      }
      
      const notificationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const notification = {
        id: notificationId,
        hotelSlug,
        message,
        type,
        tableNumber: req.body.tableNumber || null,
        timestamp: new Date().toISOString(),
        isNew: true
      };
      
      global.hotelNotifications[hotelSlug].push(notification);
      
      // Keep only last 50 notifications per hotel
      if (global.hotelNotifications[hotelSlug].length > 50) {
        global.hotelNotifications[hotelSlug] = global.hotelNotifications[hotelSlug].slice(-50);
      }
      
      res.json({ 
        success: true, 
        message: "Notification sent successfully",
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Send notification error:", error);
      res.status(500).json({ message: "Failed to send notification" });
    }
  });

  // Admin notifications endpoint
  app.get("/api/admin/notifications", requireAdminAuth, async (req, res) => {
    try {
      // Get notifications from global state - production ready
      const notifications = global.adminNotifications || [];

      res.json({ notifications });
    } catch (error) {
      console.error("Get admin notifications error:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });



  // Password change OTP endpoints
  app.post("/api/hotel/send-password-otp", async (req, res) => {
    try {
      const { phone } = req.body;

      if (!phone) {
        return res.status(400).json({ message: "Phone number is required" });
      }

      // Find hotel by phone number
      const hotel = await storage.getHotelByPhone(phone);
      if (!hotel) {
        return res.status(400).json({ message: "Hotel not found with this phone number" });
      }

      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Store OTP temporarily (in real app, use Redis or database with TTL)
      if (!global.otpStorage) {
        global.otpStorage = {};
      }
      
      global.otpStorage[phone] = {
        otp,
        timestamp: new Date(),
        attempts: 0
      };

      // Development: SMS service removed - OTP will only be logged in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`Password change OTP for ${phone}: ${otp}`);
      }

      res.json({ message: "OTP sent successfully" });
    } catch (error) {
      console.error("Send password OTP error:", error);
      res.status(500).json({ message: "Failed to send OTP" });
    }
  });

  app.post("/api/hotel/verify-password-otp", async (req, res) => {
    try {
      const { phone, otp } = req.body;

      if (!phone || !otp) {
        return res.status(400).json({ message: "Phone number and OTP are required" });
      }

      // Find hotel by phone number
      const hotel = await storage.getHotelByPhone(phone);
      if (!hotel) {
        return res.status(400).json({ message: "Hotel not found with this phone number" });
      }

      const storedOtpData = global.otpStorage?.[phone];
      if (!storedOtpData) {
        return res.status(400).json({ message: "No OTP found. Please request a new one." });
      }

      // Check if OTP is expired (5 minutes)
      const otpAge = new Date().getTime() - new Date(storedOtpData.timestamp).getTime();
      if (otpAge > 5 * 60 * 1000) {
        delete global.otpStorage[phone];
        return res.status(400).json({ message: "OTP has expired. Please request a new one." });
      }

      // Verify OTP
      if (storedOtpData.otp !== otp) {
        storedOtpData.attempts += 1;
        if (storedOtpData.attempts >= 3) {
          delete global.otpStorage[phone];
          return res.status(400).json({ message: "Too many failed attempts. Please request a new OTP." });
        }
        return res.status(400).json({ message: "Invalid OTP" });
      }

      // Mark OTP as verified
      storedOtpData.verified = true;

      res.json({ message: "OTP verified successfully" });
    } catch (error) {
      console.error("Verify password OTP error:", error);
      res.status(500).json({ message: "Failed to verify OTP" });
    }
  });

  app.post("/api/hotel/change-password", async (req, res) => {
    try {
      const { phone, newPassword, otp } = req.body;

      if (!phone || !newPassword || !otp) {
        return res.status(400).json({ message: "Phone, new password, and OTP are required" });
      }

      // Find hotel by phone number
      const hotel = await storage.getHotelByPhone(phone);
      if (!hotel) {
        return res.status(400).json({ message: "Hotel not found with this phone number" });
      }

      // Verify OTP is still valid and verified
      const storedOtpData = global.otpStorage?.[phone];
      if (!storedOtpData || !storedOtpData.verified || storedOtpData.otp !== otp) {
        return res.status(400).json({ message: "Invalid or expired OTP. Please verify OTP again." });
      }

      // Validate new password
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters long" });
      }

      // Hash the new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password in database
      await storage.updateHotelPassword(hotel.id, hashedPassword);

      // Clean up OTP data
      delete global.otpStorage[phone];

      // Create admin notification for password change
      const notification = {
        id: Date.now().toString(),
        hotelSlug: hotel.slug,
        hotelName: hotel.name,
        title: "Password Changed",
        message: `Hotel "${hotel.name}" has changed their password. New password: ${newPassword}`,
        type: "security",
        timestamp: new Date().toISOString(),
        read: false
      };

      // Store notification in global state
      if (!global.adminNotifications) {
        global.adminNotifications = [];
      }
      global.adminNotifications.unshift(notification);

      // Keep only latest 50 notifications
      if (global.adminNotifications.length > 50) {
        global.adminNotifications = global.adminNotifications.slice(0, 50);
      }

      console.log(`🔐 Password changed for hotel: ${hotel.name} (${hotel.phone})`);
      console.log(`📧 Admin notification created for password change`);

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });

  // Staff notification endpoints
  app.post("/api/:hotelSlug/call-staff", async (req, res) => {
    try {
      const { hotelSlug } = req.params;
      
      // Get hotel by slug
      const hotel = await storage.getHotelBySlug(hotelSlug);
      if (!hotel) {
        return res.status(404).json({ message: "Hotel not found" });
      }
      
      const validation = insertStaffNotificationSchema.safeParse({
        ...req.body,
        hotel_id: hotel.id
      });
      
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid notification data",
          errors: validation.error.errors 
        });
      }
      
      const notification = await storage.createStaffNotification(validation.data);
      
      console.log(`🔔 Staff notification created for ${hotel.name}: Table ${notification.table_number}`);
      
      // Broadcast staff notification to hotel admin via WebSocket
      if (typeof global.broadcastToHotel === 'function') {
        global.broadcastToHotel(hotel.id, {
          type: 'staff_call',
          notification: notification,
          message: `🔔 Table ${notification.table_number} is calling for assistance`
        });
      }
      
      res.status(201).json({
        message: "Staff notification sent successfully",
        notification
      });
    } catch (error) {
      console.error("Create staff notification error:", error);
      res.status(500).json({ message: "Failed to send staff notification" });
    }
  });

  // Get staff notifications for hotel admin
  app.get("/api/hotel/notifications/:hotelSlug", requireHotelAuth, async (req: any, res) => {
    try {
      const { hotelSlug } = req.params;
      const hotelId = req.session.hotel.id;
      
      // Verify the hotel slug matches the logged-in hotel
      const hotel = await storage.getHotelById(hotelId);
      if (!hotel || hotel.slug !== hotelSlug) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const notifications = await storage.getStaffNotificationsByHotel(hotelId);
      res.json({ notifications });
    } catch (error) {
      console.error("Get staff notifications error:", error);
      res.status(500).json({ message: "Failed to get staff notifications" });
    }
  });

  // Acknowledge staff notification
  app.put("/api/hotel/notifications/:id/acknowledge", requireHotelAuth, async (req: any, res) => {
    try {
      const notificationId = parseInt(req.params.id);
      await storage.acknowledgeStaffNotification(notificationId);
      
      res.json({ message: "Notification acknowledged" });
    } catch (error) {
      console.error("Acknowledge notification error:", error);
      res.status(500).json({ message: "Failed to acknowledge notification" });
    }
  });

  // Get mergeable orders for hotel admin (last 30 minutes)
  app.get("/api/hotel/orders/mergeable", requireHotelAuth, async (req: any, res) => {
    try {
      const hotelId = req.session.hotel.id;
      const { customer_phone } = req.query;
      
      if (!customer_phone) {
        return res.status(400).json({ message: "Customer phone number is required" });
      }
      
      // Get orders from last 30 minutes for this customer
      const mergeableOrders = await storage.getMergeableOrdersForHotel(hotelId, customer_phone, 0.5); // 30 minutes
      
      res.json(mergeableOrders);
    } catch (error) {
      console.error("Mergeable orders error:", error);
      res.status(500).json({ message: "Failed to fetch mergeable orders" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time notifications
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store WebSocket connections by hotel ID
  const hotelConnections = new Map<number, Set<WebSocket>>();

  wss.on('connection', (ws: WebSocket, req: any) => {
    console.log('🔌 WebSocket connection established');
    
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        
        if (data.type === 'join_hotel' && data.hotelId) {
          const hotelId = parseInt(data.hotelId);
          
          if (!hotelConnections.has(hotelId)) {
            hotelConnections.set(hotelId, new Set());
          }
          
          hotelConnections.get(hotelId)!.add(ws);
          console.log(`🏨 WebSocket joined hotel ${hotelId}`);
          
          ws.send(JSON.stringify({
            type: 'joined',
            hotelId: hotelId
          }));
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      // Remove connection from all hotels
      for (const [hotelId, connections] of hotelConnections.entries()) {
        connections.delete(ws);
        if (connections.size === 0) {
          hotelConnections.delete(hotelId);
        }
      }
      console.log('🔌 WebSocket connection closed');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  // Function to broadcast notifications to hotel admin
  global.broadcastToHotel = (hotelId: number, notification: any) => {
    const connections = hotelConnections.get(hotelId);
    if (connections) {
      const message = JSON.stringify(notification);
      connections.forEach(ws => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      });
    }
  };

  return httpServer;
}
