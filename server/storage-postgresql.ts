import { createConnection } from "./db";
import type { 
  User, 
  InsertUser, 
  Admin, 
  InsertAdmin,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  InsertMenuCategory,
  InsertMenuItem,
  InsertOrder,
  InsertOrderItem,
  StaffNotification,
  InsertStaffNotification
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Admin operations
  getAdminByEmail(email: string): Promise<Admin | undefined>;
  getAdminById(id: number): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  updateAdminLastLogin(id: number): Promise<void>;
  
  // Dashboard statistics
  getDashboardStats(): Promise<{
    totalHotels: number;
    activeHotels: number;
    pendingHotels: number;
    totalMenuItems: number;
    totalQRScans: number;
    recentHotels: any[];
  }>;
  
  // Hotel operations
  getAllHotels(): Promise<any[]>;
  getHotelById(id: number): Promise<any | undefined>;
  getHotelBySlug(slug: string): Promise<any | undefined>;
  getHotelByName(name: string): Promise<any | undefined>;
  getHotelByPhone(phone: string): Promise<any | undefined>;
  createHotel(hotel: any): Promise<any>;
  updateHotel(id: number, hotel: any): Promise<any>;
  updateHotelPassword(id: number, hashedPassword: string): Promise<void>;
  deleteHotel(id: number): Promise<void>;
  
  // Hotel dashboard statistics
  getHotelDashboardStats(hotelId: number): Promise<{
    totalMenuItems: number;
    totalCategories: number;
    totalViews: number;
    recentMenuItems: any[];
    recentCategories: any[];
  }>;

  // Visit tracking
  trackMenuVisit(hotelId: number, userAgent: string, ipAddress: string): Promise<void>;
  
  // Menu category operations
  getMenuCategoriesByHotel(hotelId: number): Promise<MenuCategory[]>;
  createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory>;
  updateMenuCategory(id: number, category: Partial<InsertMenuCategory>): Promise<MenuCategory>;
  deleteMenuCategory(id: number): Promise<void>;
  
  // Menu item operations
  getMenuItemsByHotel(hotelId: number): Promise<MenuItem[]>;
  getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem>;
  deleteMenuItem(id: number): Promise<void>;
  

  
  // Order operations
  getOrdersByHotel(hotelId: number): Promise<Order[]>;
  getOrderById(id: number): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: number, status: Order['status']): Promise<Order>;
  deleteOrder(id: number): Promise<void>;
  searchOrdersByCustomerName(customerName: string, hotelId: number): Promise<Order[]>;
  searchOrdersByCustomerNameAndPhone(customerName: string, customerPhone: string, hotelId: number): Promise<Order[]>;
  getRecentOrdersByCustomer(customerName: string, customerPhone: string, hotelId: number, hoursBack: number): Promise<Order[]>;
  getMergeableOrdersForHotel(hotelId: number, customerPhone: string, hoursBack: number): Promise<Order[]>;
  getPendingOrdersByCustomer(customerName: string, customerPhone: string | null, hotelId: number): Promise<Order[]>;
  consolidateOrders(newOrder: InsertOrder, pendingOrderIds: number[]): Promise<number>;
  
  // Feedback operations  
  getFeedbackByHotel(hotelId: number): Promise<any[]>;
  getFeedbackByOrder(orderId: number): Promise<any | undefined>;
  createFeedback(feedback: any): Promise<any>;
  getFeedbackStats(hotelId: number): Promise<any>;
  
  // Customer feedback history operations
  getCustomerFeedbackHistory(customerName: string, customerPhone: string, hotelId: number): Promise<any[]>;
  checkCustomerExists(customerName: string, hotelId: number): Promise<{ exists: boolean; hasPhone: boolean; phone?: string }>;
  getCustomerFeedbackByName(customerName: string, hotelId: number): Promise<any[]>;
}

export class PostgreSQLStorage implements IStorage {
  private formatTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} min ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      return `${diffDays}d ago`;
    }
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const connection = await createConnection();
    try {
      const result = await connection`SELECT * FROM users WHERE id = ${id}`;
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error('Error getting user:', error);
      return undefined;
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const connection = await createConnection();
    try {
      const result = await connection`SELECT * FROM users WHERE username = ${username}`;
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error('Error getting user by username:', error);
      return undefined;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const connection = await createConnection();
    try {
      const result = await connection`
        INSERT INTO users (username, password) 
        VALUES (${insertUser.username}, ${insertUser.password})
        RETURNING *
      `;
      return result[0];
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Admin operations
  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    const connection = await createConnection();
    try {
      const result = await connection`SELECT * FROM admins WHERE email = ${email}`;
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error('Error getting admin by email:', error);
      return undefined;
    }
  }

  async getAdminById(id: number): Promise<Admin | undefined> {
    const connection = await createConnection();
    try {
      const result = await connection`SELECT * FROM admins WHERE id = ${id}`;
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error('Error getting admin by id:', error);
      return undefined;
    }
  }

  async createAdmin(insertAdmin: InsertAdmin): Promise<Admin> {
    const connection = await createConnection();
    try {
      const result = await connection`
        INSERT INTO admins (email, password_hash) 
        VALUES (${insertAdmin.email}, ${insertAdmin.password})
        RETURNING *
      `;
      return result[0];
    } catch (error) {
      console.error('Error creating admin:', error);
      throw error;
    }
  }

  async updateAdminLastLogin(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection`
        UPDATE admins 
        SET last_login = NOW() 
        WHERE id = ${id}
      `;
    } catch (error) {
      console.error('Error updating admin last login:', error);
      throw error;
    }
  }

  // Dashboard statistics
  async getDashboardStats(): Promise<{
    totalHotels: number;
    activeHotels: number;
    pendingHotels: number;
    totalMenuItems: number;
    totalQRScans: number;
    recentHotels: any[];
  }> {
    const connection = await createConnection();
    try {
      // Get hotel counts
      const hotelStats = await connection`
        SELECT 
          COUNT(*) as total_hotels,
          COUNT(CASE WHEN status = 'active' THEN 1 END) as active_hotels,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_hotels
        FROM hotels
      `;

      // Get menu items count
      const menuStats = await connection`
        SELECT COUNT(*) as total_menu_items
        FROM menu_items mi
        JOIN menu_categories mc ON mi.category_id = mc.id
        JOIN hotels h ON mc.hotel_id = h.id
      `;

      // Get total website visits (menu visits) count
      const menuVisitsStats = await connection`
        SELECT COALESCE(COUNT(*), 0) as total_visits
        FROM menu_visits
      `;

      // Get recent hotels
      const recentHotels = await connection`
        SELECT id, name, status, created_at, total_views
        FROM hotels 
        ORDER BY created_at DESC 
        LIMIT 5
      `;

      return {
        totalHotels: parseInt(hotelStats[0]?.total_hotels || '0'),
        activeHotels: parseInt(hotelStats[0]?.active_hotels || '0'),
        pendingHotels: parseInt(hotelStats[0]?.pending_hotels || '0'),
        totalMenuItems: parseInt(menuStats[0]?.total_menu_items || '0'),
        totalQRScans: parseInt(menuVisitsStats[0]?.total_visits || '0'),
        recentHotels: recentHotels
      };
    } catch (error) {
      console.error('Error getting dashboard stats:', error);
      return {
        totalHotels: 0,
        activeHotels: 0,
        pendingHotels: 0,
        totalMenuItems: 0,
        totalQRScans: 0,
        recentHotels: []
      };
    }
  }

  // Hotel operations
  async getAllHotels(): Promise<any[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT 
          h.*,
          COUNT(DISTINCT mc.id) as categories_count,
          COUNT(DISTINCT mi.id) as menu_items_count,
          COUNT(DISTINCT mv.id) as visit_count
        FROM hotels h
        LEFT JOIN menu_categories mc ON h.id = mc.hotel_id
        LEFT JOIN menu_items mi ON mc.id = mi.category_id
        LEFT JOIN menu_visits mv ON h.id = mv.hotel_id
        GROUP BY h.id
        ORDER BY h.created_at DESC
      `;
      return result;
    } catch (error) {
      console.error('Error getting all hotels:', error);
      return [];
    }
  }

  async getHotelById(id: number): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      const result = await connection`SELECT * FROM hotels WHERE id = ${id}`;
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error('Error getting hotel by id:', error);
      return undefined;
    }
  }

  async getHotelBySlug(slug: string): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      const result = await connection`SELECT * FROM hotels WHERE slug = ${slug}`;
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error('Error getting hotel by slug:', error);
      return undefined;
    }
  }

  async getHotelsBySlugPattern(baseSlug: string): Promise<any[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT slug FROM hotels 
        WHERE slug = ${baseSlug} OR slug LIKE ${baseSlug + '-%'}
        ORDER BY slug
      `;
      return result;
    } catch (error) {
      console.error('Error getting hotels by slug pattern:', error);
      return [];
    }
  }

  async getHotelByName(name: string): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      const result = await connection`SELECT * FROM hotels WHERE name = ${name}`;
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error('Error getting hotel by name:', error);
      return undefined;
    }
  }

  async getHotelByPhone(phone: string): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      // Try exact match first
      let result = await connection`SELECT * FROM hotels WHERE phone = ${phone}`;
      
      if (result.length > 0) {
        return result[0];
      }
      
      // If no exact match, try with leading 0 added
      const phoneWithZero = '0' + phone;
      result = await connection`SELECT * FROM hotels WHERE phone = ${phoneWithZero}`;
      
      if (result.length > 0) {
        return result[0];
      }
      
      // If no match with leading 0, try without leading 0
      const phoneWithoutZero = phone.startsWith('0') ? phone.substring(1) : phone;
      if (phoneWithoutZero !== phone) {
        result = await connection`SELECT * FROM hotels WHERE phone = ${phoneWithoutZero}`;
        
        if (result.length > 0) {
          return result[0];
        }
      }
      
      return undefined;
    } catch (error) {
      console.error('Error getting hotel by phone:', error);
      return undefined;
    }
  }

  async createHotel(hotel: any): Promise<any> {
    const connection = await createConnection();
    try {
      const result = await connection`
        INSERT INTO hotels (name, slug, password, address, phone, email, website, description, menu_url, status, last_order_number)
        VALUES (${hotel.name}, ${hotel.slug}, ${hotel.password}, ${hotel.address || null}, ${hotel.phone || null}, 
                ${hotel.email || null}, ${hotel.website || null}, ${hotel.description || null}, 
                ${hotel.menu_url || null}, ${hotel.status || 'pending'}, 0)
        RETURNING *
      `;
      return result[0];
    } catch (error) {
      console.error('Error creating hotel:', error);
      throw error;
    }
  }

  async updateHotel(id: number, hotel: any): Promise<any> {
    const connection = await createConnection();
    try {
      // Get the existing hotel first
      const existingResult = await connection`SELECT * FROM hotels WHERE id = ${id}`;
      if (existingResult.length === 0) {
        throw new Error('Hotel not found');
      }
      const existingHotel = existingResult[0];

      // Only update fields that are provided in the update object
      const result = await connection`
        UPDATE hotels 
        SET name = ${hotel.name !== undefined ? hotel.name : existingHotel.name}, 
            slug = ${hotel.slug !== undefined ? hotel.slug : existingHotel.slug}, 
            address = ${hotel.address !== undefined ? hotel.address : existingHotel.address}, 
            phone = ${hotel.phone !== undefined ? hotel.phone : existingHotel.phone}, 
            email = ${hotel.email !== undefined ? hotel.email : existingHotel.email}, 
            website = ${hotel.website !== undefined ? hotel.website : existingHotel.website}, 
            description = ${hotel.description !== undefined ? hotel.description : existingHotel.description}, 
            status = ${hotel.status !== undefined ? hotel.status : existingHotel.status}, 
            template_theme = ${hotel.template_theme !== undefined ? hotel.template_theme : existingHotel.template_theme},
            template_colors = ${hotel.template_colors !== undefined ? hotel.template_colors : existingHotel.template_colors},
            gst_enabled = ${hotel.gst_enabled !== undefined ? hotel.gst_enabled : existingHotel.gst_enabled},
            gst_percentage = ${hotel.gst_percentage !== undefined ? hotel.gst_percentage : existingHotel.gst_percentage},
            updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `;
      return result[0];
    } catch (error) {
      console.error('Error updating hotel:', error);
      throw error;
    }
  }

  async updateHotelPassword(id: number, hashedPassword: string): Promise<void> {
    const connection = await createConnection();
    try {
      await connection`
        UPDATE hotels 
        SET password = ${hashedPassword}, 
            updated_at = NOW()
        WHERE id = ${id}
      `;
    } catch (error) {
      console.error('Error updating hotel password:', error);
      throw error;
    }
  }

  async deleteHotel(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection`DELETE FROM hotels WHERE id = ${id}`;
    } catch (error) {
      console.error('Error deleting hotel:', error);
      throw error;
    }
  }

  // Hotel dashboard statistics
  async getHotelDashboardStats(hotelId: number): Promise<{
    totalMenuItems: number;
    totalCategories: number;
    totalViews: number;
    recentMenuItems: any[];
    recentCategories: any[];
  }> {
    const connection = await createConnection();
    try {
      // Get categories count
      const categoriesResult = await connection`
        SELECT COUNT(*) as total_categories
        FROM menu_categories 
        WHERE hotel_id = ${hotelId}
      `;

      // Get menu items count
      const itemsResult = await connection`
        SELECT COUNT(*) as total_menu_items
        FROM menu_items mi
        JOIN menu_categories mc ON mi.category_id = mc.id
        WHERE mc.hotel_id = ${hotelId}
      `;

      // Get hotel views from menu_visits table
      const viewsResult = await connection`
        SELECT COUNT(*) as total_views
        FROM menu_visits
        WHERE hotel_id = ${hotelId}
      `;

      // Get recent menu items
      const recentItems = await connection`
        SELECT mi.id, mi.name, mc.name as category, mi.price, mi.created_at
        FROM menu_items mi
        JOIN menu_categories mc ON mi.category_id = mc.id
        WHERE mc.hotel_id = ${hotelId}
        ORDER BY mi.created_at DESC
        LIMIT 4
      `;

      // Get recent categories
      const recentCategories = await connection`
        SELECT mc.id, mc.name, COUNT(mi.id) as item_count, mc.created_at
        FROM menu_categories mc
        LEFT JOIN menu_items mi ON mc.id = mi.category_id
        WHERE mc.hotel_id = ${hotelId}
        GROUP BY mc.id, mc.name, mc.created_at
        ORDER BY mc.created_at DESC
        LIMIT 2
      `;

      // Format recent menu items with proper currency and date
      const formattedRecentItems = recentItems.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category,
        price: `₹${item.price}`,
        addedAt: this.formatTimeAgo(new Date(item.created_at))
      }));

      // Format recent categories with proper date
      const formattedRecentCategories = recentCategories.map(category => ({
        id: category.id,
        name: category.name,
        itemCount: category.item_count,
        addedAt: this.formatTimeAgo(new Date(category.created_at))
      }));

      return {
        totalMenuItems: parseInt(itemsResult[0]?.total_menu_items || '0'),
        totalCategories: parseInt(categoriesResult[0]?.total_categories || '0'),
        totalViews: parseInt(viewsResult[0]?.total_views || '0'),
        recentMenuItems: formattedRecentItems,
        recentCategories: formattedRecentCategories
      };
    } catch (error) {
      console.error('Error getting hotel dashboard stats:', error);
      return {
        totalMenuItems: 0,
        totalCategories: 0,
        totalViews: 0,
        recentMenuItems: [],
        recentCategories: []
      };
    }
  }

  // Menu category operations
  async getMenuCategoriesByHotel(hotelId: number): Promise<MenuCategory[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT * FROM menu_categories 
        WHERE hotel_id = ${hotelId}
        ORDER BY sort_order, name
      `;
      return result;
    } catch (error) {
      console.error('Error getting menu categories:', error);
      return [];
    }
  }

  async createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory> {
    const connection = await createConnection();
    try {
      const result = await connection`
        INSERT INTO menu_categories (hotel_id, name, description, sort_order)
        VALUES (${category.hotel_id}, ${category.name}, ${category.description || null}, ${category.sort_order || 0})
        RETURNING *
      `;
      return result[0];
    } catch (error) {
      console.error('Error creating menu category:', error);
      throw error;
    }
  }

  async updateMenuCategory(id: number, category: Partial<InsertMenuCategory>): Promise<MenuCategory> {
    const connection = await createConnection();
    try {
      const result = await connection`
        UPDATE menu_categories 
        SET name = ${category.name || null}, 
            description = ${category.description || null}
        WHERE id = ${id}
        RETURNING *
      `;
      return result[0];
    } catch (error) {
      console.error('Error updating menu category:', error);
      throw error;
    }
  }

  async deleteMenuCategory(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection`DELETE FROM menu_categories WHERE id = ${id}`;
    } catch (error) {
      console.error('Error deleting menu category:', error);
      throw error;
    }
  }

  // Menu item operations
  async getMenuItemsByHotel(hotelId: number): Promise<MenuItem[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT mi.*, mc.name as category_name
        FROM menu_items mi
        JOIN menu_categories mc ON mi.category_id = mc.id
        WHERE mc.hotel_id = ${hotelId}
        ORDER BY mi.sort_order, mi.name
      `;
      return result;
    } catch (error) {
      console.error('Error getting menu items by hotel:', error);
      return [];
    }
  }

  async getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT * FROM menu_items 
        WHERE category_id = ${categoryId}
        ORDER BY sort_order, name
      `;
      return result;
    } catch (error) {
      console.error('Error getting menu items by category:', error);
      return [];
    }
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const connection = await createConnection();
    try {
      const result = await connection`
        INSERT INTO menu_items (hotel_id, category_id, name, description, price, image_url, veg_type, sort_order)
        VALUES (${item.hotel_id}, ${item.category_id}, ${item.name}, ${item.description || null}, 
                ${item.price}, ${item.image_url || null}, ${(item as any).veg_type || 'veg'}, ${item.sort_order || 0})
        RETURNING *
      `;
      return result[0];
    } catch (error) {
      console.error('Error creating menu item:', error);
      throw error;
    }
  }

  async updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem> {
    const connection = await createConnection();
    try {
      const result = await connection`
        UPDATE menu_items 
        SET name = ${item.name}, 
            description = ${item.description || ''}, 
            price = ${item.price}, 
            category_id = ${item.category_id},
            veg_type = ${(item as any).veg_type || 'veg'}
        WHERE id = ${id}
        RETURNING *
      `;
      return result[0];
    } catch (error) {
      console.error('Error updating menu item:', error);
      throw error;
    }
  }

  async deleteMenuItem(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection`DELETE FROM menu_items WHERE id = ${id}`;
    } catch (error) {
      console.error('Error deleting menu item:', error);
      throw error;
    }
  }



  // Order operations
  async getOrdersByHotel(hotelId: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      // Get all orders first
      const orders = await connection`
        SELECT * FROM orders 
        WHERE hotel_id = ${hotelId}
        ORDER BY created_at DESC
      `;

      // Then get items for each order
      const ordersWithItems = [];
      for (const order of orders) {
        const items = await connection`
          SELECT 
            oi.*,
            mi.name as menu_item_name
          FROM order_items oi
          LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
          WHERE oi.order_id = ${order.id}
          ORDER BY oi.id
        `;
        
        ordersWithItems.push({
          ...order,
          items: items || []
        });
      }
      
      return ordersWithItems;
    } catch (error) {
      console.error('Error getting orders by hotel:', error);
      throw error;
    }
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const connection = await createConnection();
    try {
      console.log('Creating order with data:', order);
      
      // Get the next order number for this hotel and create the order
      const hotelResult = await connection.unsafe(`
        UPDATE hotels 
        SET last_order_number = last_order_number + 1
        WHERE id = $1
        RETURNING last_order_number
      `, [order.hotel_id]);
      
      const nextOrderNumber = hotelResult[0]?.last_order_number || 1;
      
      // Create the order using raw query to avoid cache issues
      const orderResult = await connection.unsafe(`
        INSERT INTO orders (hotel_id, order_number, customer_name, customer_phone, table_number, total_amount, status, notes, payment_method, payment_status, payment_transaction_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id, hotel_id, order_number, customer_name, customer_phone, table_number, total_amount, status, notes, payment_method, payment_status, payment_transaction_id, created_at, updated_at
      `, [
        order.hotel_id, 
        nextOrderNumber,
        order.customer_name, 
        order.customer_phone || null, 
        order.table_number || null, 
        order.total_amount, 
        order.status || 'pending', 
        order.notes || null,
        order.payment_method || 'cash',
        order.payment_status || 'cash_on_delivery',
        order.payment_transaction_id || null
      ]);
      
      const newOrder = orderResult[0];
      console.log('Order created successfully with order number:', newOrder.order_number, newOrder);
      
      // Create order items
      console.log('Creating order items:', order.items);
      for (const item of order.items) {
        const unitPrice = item.unit_price || item.price;
        const totalPrice = item.total_price || (unitPrice * item.quantity);
        
        console.log('Inserting order item:', {
          order_id: newOrder.id,
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          unit_price: unitPrice,
          total_price: totalPrice,
          special_instructions: item.special_instructions
        });
        
        await connection.unsafe(`
          INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, total_price, special_instructions)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [
          newOrder.id, 
          item.menu_item_id, 
          item.quantity, 
          unitPrice, 
          totalPrice, 
          item.special_instructions || null
        ]);
      }
      
      return newOrder;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  async updateOrderPaymentStatus(orderId: number, paymentStatus: string, transactionId?: string): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.unsafe(`
        UPDATE orders 
        SET payment_status = $1, payment_transaction_id = $2, updated_at = NOW()
        WHERE id = $3
      `, [paymentStatus, transactionId || null, orderId]);
    } catch (error) {
      console.error('Error updating order payment status:', error);
      throw error;
    }
  }

  async updateHotelPaymentSettings(hotelId: number, settings: {
    payment_mode: string;
    paytm_merchant_key?: string | null;
    payment_gateway_active: boolean;
  }): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.unsafe(`
        UPDATE hotels 
        SET payment_mode = $1, paytm_merchant_key = $2, payment_gateway_active = $3, updated_at = NOW()
        WHERE id = $4
      `, [settings.payment_mode, settings.paytm_merchant_key, settings.payment_gateway_active, hotelId]);
    } catch (error) {
      console.error('Error updating hotel payment settings:', error);
      throw error;
    }
  }

  async getHotelByPhone(phone: string): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      // Normalize phone number for search
      const normalizedPhone = phone.replace(/\D/g, '');
      
      const results = await connection.unsafe(`
        SELECT * FROM hotels 
        WHERE REPLACE(REPLACE(REPLACE(phone, '+', ''), '-', ''), ' ', '') LIKE $1
           OR REPLACE(REPLACE(REPLACE(phone, '+', ''), '-', ''), ' ', '') LIKE $2
           OR REPLACE(REPLACE(REPLACE(phone, '+', ''), '-', ''), ' ', '') LIKE $3
      `, [`%${normalizedPhone}`, `%91${normalizedPhone}`, `%0${normalizedPhone}`]);
      
      return results[0];
    } catch (error) {
      console.error('Error getting hotel by phone:', error);
      throw error;
    }
  }

  // Order operations (removed duplicate - using implementation from line 678)

  async getOrderById(id: number): Promise<Order | undefined> {
    const connection = await createConnection();
    try {
      const orderResult = await connection`SELECT * FROM orders WHERE id = ${id}`;
      if (orderResult.length === 0) return undefined;
      
      const order = orderResult[0];
      
      // Get order items
      const items = await connection`
        SELECT 
          oi.*,
          mi.name as menu_item_name
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = ${id}
        ORDER BY oi.id
      `;
      
      return {
        ...order,
        items: items || []
      } as Order;
    } catch (error) {
      console.error('Error getting order by id:', error);
      return undefined;
    }
  }

  async updateOrderStatus(id: number, status: Order['status']): Promise<Order> {
    const connection = await createConnection();
    try {
      const result = await connection`
        UPDATE orders 
        SET status = ${status}, updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `;
      return result[0] as Order;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  async deleteOrder(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      // Delete order items first (CASCADE should handle this, but being explicit)
      await connection`DELETE FROM order_items WHERE order_id = ${id}`;
      // Delete the order
      await connection`DELETE FROM orders WHERE id = ${id}`;
    } catch (error) {
      console.error('Error deleting order:', error);
      throw error;
    }
  }

  async deleteAllMenuImages(hotelId: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection`DELETE FROM menu_images WHERE hotel_id = ${hotelId}`;
    } catch (error) {
      console.error('Error deleting all menu images:', error);
      throw error;
    }
  }

  // Visit tracking
  async trackMenuVisit(hotelId: number, userAgent: string, ipAddress: string): Promise<void> {
    try {
      const connection = await createConnection();
      await connection`
        INSERT INTO menu_visits (hotel_id, user_agent, ip_address)
        VALUES (${hotelId}, ${userAgent}, ${ipAddress})
      `;
      console.log(`Menu visit tracked for hotel ${hotelId}`);
    } catch (error) {
      console.error('Error tracking menu visit:', error);
      // Don't throw error, just log it - visit tracking shouldn't break the main flow
    }
  }

  // Feedback operations
  async getFeedbackByHotel(hotelId: number): Promise<any[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT 
          f.id,
          f.order_id,
          f.hotel_id,
          f.rating,
          f.feedback_text,
          f.order_items_feedback,
          f.created_at,
          COALESCE(f.customer_name, o.customer_name) as customer_name,
          o.customer_name as order_customer_name,
          COALESCE(f.customer_phone, o.customer_phone) as customer_phone,
          o.total_amount,
          o.created_at as order_date,
          o.status as order_status
        FROM order_feedback f
        JOIN orders o ON f.order_id = o.id
        WHERE f.hotel_id = ${hotelId}
        ORDER BY f.created_at DESC
      `;
      return result as any[];
    } catch (error) {
      console.error('Error getting feedback by hotel:', error);
      return [];
    }
  }

  async getFeedbackByOrder(orderId: number): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT * FROM order_feedback 
        WHERE order_id = ${orderId}
        LIMIT 1
      `;
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error('Error getting feedback by order:', error);
      return undefined;
    }
  }

  async createFeedback(feedback: any): Promise<any> {
    const connection = await createConnection();
    try {
      console.log('Creating feedback with data:', JSON.stringify(feedback, null, 2));
      
      // Use COALESCE in SQL to handle NULL values, and be very explicit about data types
      const result = await connection`
        INSERT INTO order_feedback (
          order_id, hotel_id, customer_name, customer_phone, 
          rating, feedback_text, order_items_feedback
        )
        VALUES (
          ${feedback.order_id}::integer, 
          ${feedback.hotel_id}::integer, 
          COALESCE(${feedback.customer_name}, NULL)::varchar, 
          COALESCE(${feedback.customer_phone}, NULL)::varchar,
          ${feedback.rating}::integer, 
          COALESCE(${feedback.feedback_text}, NULL)::text, 
          COALESCE(${feedback.order_items_feedback}, NULL)::text
        )
        RETURNING *
      `;
      console.log('Feedback created successfully:', result[0]);
      return result[0];
    } catch (error) {
      console.error('Error creating feedback:', error);
      throw error;
    }
  }

  // Customer feedback history operations
  async getCustomerFeedbackHistory(customerName: string, customerPhone: string, hotelId: number): Promise<any[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT 
          f.id,
          f.order_id,
          f.rating,
          f.feedback_text,
          f.order_items_feedback,
          f.created_at,
          o.total_amount,
          o.created_at as order_date,
          o.status as order_status
        FROM order_feedback f
        JOIN orders o ON f.order_id = o.id
        WHERE f.hotel_id = ${hotelId}
        AND LOWER(TRIM(COALESCE(f.customer_name, o.customer_name))) = LOWER(TRIM(${customerName}))
        AND COALESCE(f.customer_phone, o.customer_phone) = ${customerPhone}
        ORDER BY f.created_at DESC
      `;
      return result as any[];
    } catch (error) {
      console.error('Error getting customer feedback history:', error);
      return [];
    }
  }

  async checkCustomerExists(customerName: string, hotelId: number): Promise<{ exists: boolean; hasPhone: boolean; phone?: string }> {
    const connection = await createConnection();
    try {
      // First check in orders table for customer with phone
      const orderResult = await connection`
        SELECT customer_phone, created_at
        FROM orders 
        WHERE hotel_id = ${hotelId}
        AND LOWER(TRIM(customer_name)) = LOWER(TRIM(${customerName}))
        AND customer_phone IS NOT NULL
        AND customer_phone != ''
        ORDER BY created_at DESC
        LIMIT 1
      `;

      if (orderResult.length > 0) {
        return { 
          exists: true, 
          hasPhone: true, 
          phone: orderResult[0].customer_phone 
        };
      }

      // Check if customer exists without phone
      const customerExistsResult = await connection`
        SELECT COUNT(*) as count
        FROM orders 
        WHERE hotel_id = ${hotelId}
        AND LOWER(TRIM(customer_name)) = LOWER(TRIM(${customerName}))
      `;

      const exists = parseInt(customerExistsResult[0].count) > 0;
      
      return { 
        exists, 
        hasPhone: false 
      };
    } catch (error) {
      console.error('Error checking customer exists:', error);
      return { exists: false, hasPhone: false };
    }
  }

  async getCustomerFeedbackByName(customerName: string, hotelId: number): Promise<any[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT 
          f.id,
          f.order_id,
          f.rating,
          f.feedback_text,
          f.order_items_feedback,
          f.created_at,
          COALESCE(f.customer_phone, o.customer_phone) as customer_phone,
          o.total_amount,
          o.created_at as order_date,
          o.status as order_status
        FROM order_feedback f
        JOIN orders o ON f.order_id = o.id
        WHERE f.hotel_id = ${hotelId}
        AND LOWER(TRIM(COALESCE(f.customer_name, o.customer_name))) = LOWER(TRIM(${customerName}))
        ORDER BY f.created_at DESC
      `;
      return result as any[];
    } catch (error) {
      console.error('Error getting customer feedback by name:', error);
      return [];
    }
  }

  async getFeedbackStats(hotelId: number): Promise<any> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT 
          COUNT(*) as total_feedback,
          AVG(rating) as average_rating,
          COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star,
          COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star,
          COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star,
          COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star,
          COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
        FROM order_feedback
        WHERE hotel_id = ${hotelId}
      `;
      return result[0] || {
        total_feedback: 0,
        average_rating: 0,
        five_star: 0,
        four_star: 0,
        three_star: 0,
        two_star: 0,
        one_star: 0
      };
    } catch (error) {
      console.error('Error getting feedback stats:', error);
      return {
        total_feedback: 0,
        average_rating: 0,
        five_star: 0,
        four_star: 0,
        three_star: 0,
        two_star: 0,
        one_star: 0
      };
    }
  }

  async getPendingOrdersByCustomer(customerName: string, customerPhone: string | null, hotelId: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      let query;
      let params: any[] = [hotelId, customerName.toLowerCase().trim()];
      
      if (customerPhone) {
        query = `
          SELECT o.*, array_agg(
            json_build_object(
              'id', oi.id,
              'menu_item_id', oi.menu_item_id,
              'quantity', oi.quantity,
              'price_per_item', oi.price_per_item,
              'special_instructions', oi.special_instructions,
              'menu_item_name', mi.name,
              'menu_item_description', mi.description
            ) ORDER BY oi.id
          ) as items
          FROM orders o
          LEFT JOIN order_items oi ON o.id = oi.order_id
          LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
          WHERE o.hotel_id = $1 
          AND LOWER(TRIM(o.customer_name)) = $2
          AND o.customer_phone = $3
          AND o.status = 'pending'
          GROUP BY o.id
          ORDER BY o.created_at ASC
        `;
        params.push(customerPhone);
      } else {
        query = `
          SELECT o.*, array_agg(
            json_build_object(
              'id', oi.id,
              'menu_item_id', oi.menu_item_id,
              'quantity', oi.quantity,
              'price_per_item', oi.price_per_item,
              'special_instructions', oi.special_instructions,
              'menu_item_name', mi.name,
              'menu_item_description', mi.description
            ) ORDER BY oi.id
          ) as items
          FROM orders o
          LEFT JOIN order_items oi ON o.id = oi.order_id
          LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
          WHERE o.hotel_id = $1 
          AND LOWER(TRIM(o.customer_name)) = $2
          AND o.status = 'pending'
          GROUP BY o.id
          ORDER BY o.created_at ASC
        `;
      }
      
      const result = await connection.unsafe(query, params);
      return result.map((order: any) => ({
        ...order,
        items: order.items.filter((item: any) => item.id !== null) // Remove null items
      }));
    } catch (error) {
      console.error('Error getting pending orders by customer:', error);
      return [];
    }
  }

  async consolidateOrders(newOrder: InsertOrder, pendingOrderIds: number[]): Promise<number> {
    const connection = await createConnection();
    try {
      console.log('Consolidating orders:', { newOrder, pendingOrderIds });
      
      // Get the pending orders to consolidate
      const pendingOrders = await connection.unsafe(`
        SELECT o.*, array_agg(
          json_build_object(
            'id', oi.id,
            'menu_item_id', oi.menu_item_id,
            'quantity', oi.quantity,
            'unit_price', oi.unit_price,
            'total_price', oi.total_price,
            'special_instructions', oi.special_instructions
          ) ORDER BY oi.id
        ) as items
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.id = ANY($1) AND o.status = 'pending'
        GROUP BY o.id
        ORDER BY o.created_at ASC
      `, [pendingOrderIds]);
      
      if (pendingOrders.length === 0) {
        throw new Error('No valid pending orders found to consolidate');
      }
      
      // Calculate total amount including pending orders
      const pendingTotal = pendingOrders.reduce((sum: number, order: any) => sum + parseFloat(order.total_amount), 0);
      const consolidatedTotal = newOrder.total_amount + pendingTotal;
      
      // Create the consolidated order
      const hotelResult = await connection.unsafe(`
        UPDATE hotels 
        SET last_order_number = last_order_number + 1
        WHERE id = $1
        RETURNING last_order_number
      `, [newOrder.hotel_id]);
      
      const nextOrderNumber = hotelResult[0]?.last_order_number || 1;
      
      // Create consolidated order
      const orderResult = await connection.unsafe(`
        INSERT INTO orders (hotel_id, order_number, customer_name, customer_phone, table_number, total_amount, status, notes, payment_method, payment_status, payment_transaction_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id
      `, [
        newOrder.hotel_id, 
        nextOrderNumber,
        newOrder.customer_name, 
        newOrder.customer_phone || null, 
        newOrder.table_number || null, 
        consolidatedTotal, 
        newOrder.status || 'pending', 
        newOrder.notes || null,
        newOrder.payment_method || 'cash',
        newOrder.payment_status || 'cash_on_delivery',
        newOrder.payment_transaction_id || null
      ]);
      
      const consolidatedOrderId = orderResult[0].id;
      
      // Add new order items
      for (const item of newOrder.items) {
        const unitPrice = item.unit_price || item.price;
        const totalPrice = item.total_price || (unitPrice * item.quantity);
        
        await connection.unsafe(`
          INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, total_price, special_instructions)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [consolidatedOrderId, item.menu_item_id, item.quantity, unitPrice, totalPrice, item.special_instructions || null]);
      }
      
      // Add items from pending orders
      for (const pendingOrder of pendingOrders) {
        for (const item of pendingOrder.items.filter((item: any) => item.id !== null)) {
          const unitPrice = item.unit_price;
          const totalPrice = item.total_price || (unitPrice * item.quantity);
          
          await connection.unsafe(`
            INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, total_price, special_instructions)
            VALUES ($1, $2, $3, $4, $5, $6)
          `, [consolidatedOrderId, item.menu_item_id, item.quantity, unitPrice, totalPrice, item.special_instructions || null]);
        }
      }
      
      // Mark pending orders as consolidated (cancelled)
      await connection.unsafe(`
        UPDATE orders 
        SET status = 'cancelled', notes = COALESCE(notes, '') || ' - Consolidated into order #' || $2
        WHERE id = ANY($1)
      `, [pendingOrderIds, nextOrderNumber]);
      
      console.log('Order consolidation completed:', consolidatedOrderId);
      return consolidatedOrderId;
    } catch (error) {
      console.error('Error consolidating orders:', error);
      throw error;
    }
  }

  async searchOrdersByCustomerName(customerName: string, hotelId: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      // First get the basic order information
      const orders = await connection`
        SELECT * FROM orders 
        WHERE LOWER(customer_name) = LOWER(${customerName}) 
        AND hotel_id = ${hotelId}
        ORDER BY created_at DESC
        LIMIT 5
      `;
      
      // For each order, get the items
      const ordersWithItems = await Promise.all(
        orders.map(async (order: any) => {
          const items = await connection`
            SELECT oi.*, mi.name as menu_item_name
            FROM order_items oi
            LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
            WHERE oi.order_id = ${order.id}
          `;
          
          return {
            ...order,
            items: items || []
          };
        })
      );
      
      return ordersWithItems as Order[];
    } catch (error) {
      console.error('Error searching orders by customer name:', error);
      return [];
    }
  }

  async searchOrdersByCustomerNameAndPhone(customerName: string, customerPhone: string, hotelId: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      // First get the basic order information
      const orders = await connection`
        SELECT * FROM orders 
        WHERE LOWER(customer_name) = LOWER(${customerName}) 
        AND customer_phone = ${customerPhone}
        AND hotel_id = ${hotelId}
        ORDER BY created_at DESC
        LIMIT 5
      `;
      
      // For each order, get the items
      const ordersWithItems = await Promise.all(
        orders.map(async (order: any) => {
          const items = await connection`
            SELECT oi.*, mi.name as menu_item_name
            FROM order_items oi
            LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
            WHERE oi.order_id = ${order.id}
          `;
          
          return {
            ...order,
            items: items || []
          };
        })
      );
      
      return ordersWithItems as Order[];
    } catch (error) {
      console.error('Error searching orders by customer name and phone:', error);
      return [];
    }
  }

  async getRecentOrdersByCustomer(customerName: string, customerPhone: string, hotelId: number, hoursBack: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      // Get orders from last X hours for this customer
      const orders = await connection`
        SELECT * FROM orders 
        WHERE LOWER(customer_name) = LOWER(${customerName}) 
        AND customer_phone = ${customerPhone}
        AND hotel_id = ${hotelId}
        AND created_at > NOW() - INTERVAL '${hoursBack} hours'
        ORDER BY created_at DESC
      `;
      
      // For each order, get the items
      const ordersWithItems = await Promise.all(
        orders.map(async (order: any) => {
          const items = await connection`
            SELECT oi.*, mi.name as menu_item_name
            FROM order_items oi
            LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
            WHERE oi.order_id = ${order.id}
          `;
          
          return {
            ...order,
            items: items || []
          };
        })
      );
      
      return ordersWithItems as Order[];
    } catch (error) {
      console.error('Error getting recent orders by customer:', error);
      return [];
    }
  }

  async getMergeableOrdersForHotel(hotelId: number, customerPhone: string, hoursBack: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      // Get pending orders from last X hours for this phone number
      const orders = await connection`
        SELECT * FROM orders 
        WHERE customer_phone = ${customerPhone}
        AND hotel_id = ${hotelId}
        AND status = 'pending'
        AND created_at > NOW() - INTERVAL '${hoursBack} hours'
        ORDER BY created_at DESC
      `;
      
      // For each order, get the items
      const ordersWithItems = await Promise.all(
        orders.map(async (order: any) => {
          const items = await connection`
            SELECT oi.*, mi.name as menu_item_name
            FROM order_items oi
            LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
            WHERE oi.order_id = ${order.id}
          `;
          
          return {
            ...order,
            items: items || []
          };
        })
      );
      
      return ordersWithItems as Order[];
    } catch (error) {
      console.error('Error getting mergeable orders for hotel:', error);
      return [];
    }
  }

  // Staff notification operations
  async createStaffNotification(notification: InsertStaffNotification): Promise<StaffNotification> {
    const connection = await createConnection();
    try {
      const result = await connection`
        INSERT INTO staff_notifications (hotel_id, table_number, customer_name, message, status)
        VALUES (${notification.hotel_id}, ${notification.table_number}, ${notification.customer_name || null}, ${notification.message}, 'pending')
        RETURNING *
      `;
      return result[0] as StaffNotification;
    } catch (error) {
      console.error('Error creating staff notification:', error);
      throw error;
    }
  }

  async getStaffNotificationsByHotel(hotelId: number): Promise<StaffNotification[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT * FROM staff_notifications 
        WHERE hotel_id = ${hotelId}
        AND status = 'pending'
        ORDER BY created_at DESC
      `;
      return result as StaffNotification[];
    } catch (error) {
      console.error('Error getting staff notifications:', error);
      return [];
    }
  }

  async acknowledgeStaffNotification(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection`
        UPDATE staff_notifications 
        SET status = 'acknowledged', acknowledged_at = NOW()
        WHERE id = ${id}
      `;
    } catch (error) {
      console.error('Error acknowledging staff notification:', error);
      throw error;
    }
  }

  async getHotelsBySlugPattern(pattern: string): Promise<any[]> {
    const connection = await createConnection();
    try {
      const result = await connection`
        SELECT * FROM hotels 
        WHERE slug LIKE ${pattern + '%'}
        ORDER BY slug
      `;
      return result as any[];
    } catch (error) {
      console.error('Error getting hotels by slug pattern:', error);
      return [];
    }
  }
}