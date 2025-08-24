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

// modify the interface with any CRUD methods
// you might need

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
  updateOrderPaymentStatus(orderId: number, paymentStatus: string, transactionId?: string): Promise<void>;
  deleteOrder(id: number): Promise<void>;
  searchOrdersByCustomerName(customerName: string, hotelId: number): Promise<Order[]>;
  searchOrdersByCustomerNameAndPhone(customerName: string, customerPhone: string, hotelId: number): Promise<Order[]>;
  getRecentOrdersByCustomer(customerName: string, customerPhone: string, hotelId: number, hoursBack: number): Promise<Order[]>;
  getMergeableOrdersForHotel(hotelId: number, customerPhone: string, hoursBack: number): Promise<Order[]>;
  getPendingOrdersByCustomer(customerName: string, customerPhone: string | null, hotelId: number): Promise<Order[]>;
  consolidateOrders(newOrder: InsertOrder, pendingOrderIds: number[]): Promise<number>;
  
  // Payment settings operations
  updateHotelPaymentSettings(hotelId: number, settings: {
    payment_mode: string;
    paytm_merchant_key?: string | null;
    payment_gateway_active: boolean;
  }): Promise<void>;
  getHotelByPhone(phone: string): Promise<any | undefined>;
  
  // Staff notification operations
  createStaffNotification(notification: InsertStaffNotification): Promise<StaffNotification>;
  getStaffNotificationsByHotel(hotelId: number): Promise<StaffNotification[]>;
  acknowledgeStaffNotification(id: number): Promise<void>;
  getHotelsBySlugPattern(pattern: string): Promise<any[]>;
}

export class MySQLStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM users WHERE id = ?',
        [id]
      );
      const users = rows as any[];
      return users.length > 0 ? users[0] : undefined;
    } finally {
      await connection.end();
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM users WHERE username = ?',
        [username]
      );
      const users = rows as any[];
      return users.length > 0 ? users[0] : undefined;
    } finally {
      await connection.end();
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const connection = await createConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO users (username, password) VALUES (?, ?)',
        [insertUser.username, insertUser.password]
      );
      const insertResult = result as any;
      
      return {
        id: insertResult.insertId,
        username: insertUser.username,
        password: insertUser.password
      };
    } finally {
      await connection.end();
    }
  }

  // Admin operations
  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM admins WHERE email = ?',
        [email]
      );
      const admins = rows as any[];
      return admins.length > 0 ? admins[0] : undefined;
    } finally {
      await connection.end();
    }
  }

  async getAdminById(id: number): Promise<Admin | undefined> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM admins WHERE id = ?',
        [id]
      );
      const admins = rows as any[];
      return admins.length > 0 ? admins[0] : undefined;
    } finally {
      await connection.end();
    }
  }

  async createAdmin(insertAdmin: InsertAdmin): Promise<Admin> {
    const connection = await createConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO admins (email, password) VALUES (?, ?)',
        [insertAdmin.email, insertAdmin.password]
      );
      const insertResult = result as any;
      
      return {
        id: insertResult.insertId,
        email: insertAdmin.email,
        password: insertAdmin.password,
        createdAt: new Date(),
        lastLogin: null
      };
    } finally {
      await connection.end();
    }
  }

  async updateAdminLastLogin(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.execute(
        'UPDATE admins SET last_login = NOW() WHERE id = ?',
        [id]
      );
    } finally {
      await connection.end();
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
      const [hotelStats] = await connection.execute(`
        SELECT 
          COUNT(*) as totalHotels,
          SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as activeHotels,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pendingHotels
        FROM hotels
      `);

      // Get menu items count
      const [menuStats] = await connection.execute(`
        SELECT COUNT(*) as totalMenuItems
        FROM menu_items mi
        JOIN menu_categories mc ON mi.category_id = mc.id
        JOIN hotels h ON mc.hotel_id = h.id
      `);

      // Get total website visits (menu visits) count
      const [menuVisitsStats] = await connection.execute(`
        SELECT COUNT(*) as totalVisits
        FROM menu_visits
      `);

      // Get recent hotels
      const [recentHotels] = await connection.execute(`
        SELECT id, name, status, created_at, total_views
        FROM hotels 
        ORDER BY created_at DESC 
        LIMIT 5
      `);

      const stats = hotelStats as any[];
      const menuResult = menuStats as any[];
      const visitsResult = menuVisitsStats as any[];

      return {
        totalHotels: stats[0]?.totalHotels || 0,
        activeHotels: stats[0]?.activeHotels || 0,
        pendingHotels: stats[0]?.pendingHotels || 0,
        totalMenuItems: menuResult[0]?.totalMenuItems || 0,
        totalQRScans: visitsResult[0]?.totalVisits || 0,
        recentHotels: recentHotels as any[]
      };
    } finally {
      await connection.end();
    }
  }

  // Hotel operations
  async getAllHotels(): Promise<any[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(`
        SELECT 
          h.*,
          COUNT(DISTINCT mc.id) as categories_count,
          COUNT(DISTINCT mi.id) as menu_items_count
        FROM hotels h
        LEFT JOIN menu_categories mc ON h.id = mc.hotel_id
        LEFT JOIN menu_items mi ON mc.id = mi.category_id
        GROUP BY h.id
        ORDER BY h.created_at DESC
      `);
      return rows as any[];
    } finally {
      await connection.end();
    }
  }

  async getHotelById(id: number): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM hotels WHERE id = ?',
        [id]
      );
      const hotels = rows as any[];
      return hotels.length > 0 ? hotels[0] : undefined;
    } finally {
      await connection.end();
    }
  }

  async getHotelBySlug(slug: string): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM hotels WHERE slug = ?',
        [slug]
      );
      const hotels = rows as any[];
      return hotels.length > 0 ? hotels[0] : undefined;
    } finally {
      await connection.end();
    }
  }

  async getHotelsBySlugPattern(baseSlug: string): Promise<any[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT slug FROM hotels WHERE slug = ? OR slug LIKE ? ORDER BY slug',
        [baseSlug, `${baseSlug}-%`]
      );
      return rows as any[];
    } finally {
      await connection.end();
    }
  }

  async getHotelByName(name: string): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM hotels WHERE name = ?',
        [name]
      );
      const hotels = rows as any[];
      return hotels.length > 0 ? hotels[0] : undefined;
    } finally {
      await connection.end();
    }
  }

  async createHotel(hotel: any): Promise<any> {
    const connection = await createConnection();
    try {
      const [result] = await connection.execute(`
        INSERT INTO hotels (name, slug, password, address, phone, email, website, description, menu_url, priority, payment_amount, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        hotel.name,
        hotel.slug,
        hotel.password,
        hotel.address || null,
        hotel.phone || null,
        hotel.email || null,
        hotel.website || null,
        hotel.description || null,
        hotel.menu_url || null,
        hotel.priority || 0,
        hotel.payment_amount || 0,
        hotel.status || 'pending'
      ]);
      
      const insertResult = result as any;
      return {
        id: insertResult.insertId,
        ...hotel
      };
    } finally {
      await connection.end();
    }
  }

  async updateHotel(id: number, hotel: any): Promise<any> {
    const connection = await createConnection();
    try {
      await connection.execute(`
        UPDATE hotels 
        SET name = ?, slug = ?, address = ?, phone = ?, email = ?, website = ?, description = ?, status = ?
        WHERE id = ?
      `, [
        hotel.name,
        hotel.slug,
        hotel.address,
        hotel.phone,
        hotel.email,
        hotel.website,
        hotel.description,
        hotel.status,
        id
      ]);
      
      return { id, ...hotel };
    } finally {
      await connection.end();
    }
  }

  async deleteHotel(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.execute('DELETE FROM hotels WHERE id = ?', [id]);
    } finally {
      await connection.end();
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
      const [categoriesResult] = await connection.execute(`
        SELECT COUNT(*) as totalCategories
        FROM menu_categories 
        WHERE hotel_id = ?
      `, [hotelId]);

      // Get menu items count
      const [itemsResult] = await connection.execute(`
        SELECT COUNT(*) as totalMenuItems
        FROM menu_items mi
        JOIN menu_categories mc ON mi.category_id = mc.id
        WHERE mc.hotel_id = ?
      `, [hotelId]);

      // Get hotel views
      const [viewsResult] = await connection.execute(`
        SELECT total_views as totalViews
        FROM hotels
        WHERE id = ?
      `, [hotelId]);

      // Get recent menu items
      const [recentItems] = await connection.execute(`
        SELECT mi.id, mi.name, mc.name as category, mi.price, mi.created_at
        FROM menu_items mi
        JOIN menu_categories mc ON mi.category_id = mc.id
        WHERE mc.hotel_id = ?
        ORDER BY mi.created_at DESC
        LIMIT 4
      `, [hotelId]);

      // Get recent categories
      const [recentCategories] = await connection.execute(`
        SELECT mc.id, mc.name, COUNT(mi.id) as itemCount, mc.created_at
        FROM menu_categories mc
        LEFT JOIN menu_items mi ON mc.id = mi.category_id
        WHERE mc.hotel_id = ?
        GROUP BY mc.id
        ORDER BY mc.created_at DESC
        LIMIT 2
      `, [hotelId]);

      const categories = categoriesResult as any[];
      const items = itemsResult as any[];
      const views = viewsResult as any[];

      // Format recent menu items with proper currency and date
      const formattedRecentItems = (recentItems as any[]).map(item => ({
        id: item.id,
        name: item.name,
        category: item.category,
        price: `₹${item.price}`,
        addedAt: this.formatTimeAgo(new Date(item.created_at))
      }));

      // Format recent categories with proper date
      const formattedRecentCategories = (recentCategories as any[]).map(category => ({
        id: category.id,
        name: category.name,
        itemCount: category.itemCount,
        addedAt: this.formatTimeAgo(new Date(category.created_at))
      }));

      return {
        totalMenuItems: items[0]?.totalMenuItems || 0,
        totalCategories: categories[0]?.totalCategories || 0,
        totalViews: views[0]?.totalViews || 0,
        recentMenuItems: formattedRecentItems,
        recentCategories: formattedRecentCategories
      };
    } finally {
      await connection.end();
    }
  }

  // Menu category operations
  async getMenuCategoriesByHotel(hotelId: number): Promise<MenuCategory[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(`
        SELECT * FROM menu_categories 
        WHERE hotel_id = ? 
        ORDER BY sort_order, name
      `, [hotelId]);
      return rows as MenuCategory[];
    } finally {
      await connection.end();
    }
  }

  async createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory> {
    const connection = await createConnection();
    try {
      const [result] = await connection.execute(`
        INSERT INTO menu_categories (hotel_id, name, description, sort_order, created_at, updated_at)
        VALUES (?, ?, ?, ?, NOW(), NOW())
      `, [category.hotel_id, category.name, category.description, category.sort_order]);
      
      const insertResult = result as any;
      return {
        id: insertResult.insertId,
        ...category,
        created_at: new Date(),
        updated_at: new Date()
      };
    } finally {
      await connection.end();
    }
  }

  async updateMenuCategory(id: number, category: Partial<InsertMenuCategory>): Promise<MenuCategory> {
    const connection = await createConnection();
    try {
      await connection.execute(`
        UPDATE menu_categories 
        SET name = ?, description = ?, sort_order = ?, updated_at = NOW()
        WHERE id = ?
      `, [category.name, category.description, category.sort_order, id]);
      
      const [rows] = await connection.execute('SELECT * FROM menu_categories WHERE id = ?', [id]);
      const categories = rows as any[];
      return categories[0];
    } finally {
      await connection.end();
    }
  }

  async deleteMenuCategory(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.execute('DELETE FROM menu_categories WHERE id = ?', [id]);
    } finally {
      await connection.end();
    }
  }

  // Menu item operations
  async getMenuItemsByHotel(hotelId: number): Promise<MenuItem[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(`
        SELECT mi.* 
        FROM menu_items mi
        JOIN menu_categories mc ON mi.category_id = mc.id
        WHERE mc.hotel_id = ?
        ORDER BY mi.sort_order, mi.name
      `, [hotelId]);
      return rows as MenuItem[];
    } finally {
      await connection.end();
    }
  }

  async getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(`
        SELECT * FROM menu_items 
        WHERE category_id = ? 
        ORDER BY sort_order, name
      `, [categoryId]);
      return rows as MenuItem[];
    } finally {
      await connection.end();
    }
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const connection = await createConnection();
    try {
      const [result] = await connection.execute(`
        INSERT INTO menu_items (hotel_id, category_id, name, description, price, image_url, is_available, sort_order, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [item.hotel_id, item.category_id, item.name, item.description, item.price, item.image_url, item.is_available, item.sort_order]);
      
      const insertResult = result as any;
      return {
        id: insertResult.insertId,
        ...item,
        created_at: new Date(),
        updated_at: new Date()
      };
    } finally {
      await connection.end();
    }
  }

  async updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem> {
    const connection = await createConnection();
    try {
      await connection.execute(`
        UPDATE menu_items 
        SET name = ?, description = ?, price = ?, image_url = ?, is_available = ?, sort_order = ?, updated_at = NOW()
        WHERE id = ?
      `, [item.name, item.description, item.price, item.image_url, item.is_available, item.sort_order, id]);
      
      const [rows] = await connection.execute('SELECT * FROM menu_items WHERE id = ?', [id]);
      const items = rows as any[];
      return items[0];
    } finally {
      await connection.end();
    }
  }

  async deleteMenuItem(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.execute('DELETE FROM menu_items WHERE id = ?', [id]);
    } finally {
      await connection.end();
    }
  }



  // Order operations
  async getOrdersByHotel(hotelId: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      const [orderRows] = await connection.execute(`
        SELECT * FROM orders 
        WHERE hotel_id = ? 
        ORDER BY created_at DESC
      `, [hotelId]);
      
      const orders = orderRows as any[];
      const ordersWithItems = await Promise.all(
        orders.map(async (order) => {
          const [itemRows] = await connection.execute(`
            SELECT * FROM order_items 
            WHERE order_id = ?
            ORDER BY id
          `, [order.id]);
          
          return {
            ...order,
            items: itemRows as OrderItem[]
          };
        })
      );
      
      return ordersWithItems;
    } finally {
      await connection.end();
    }
  }

  async getOrderById(id: number): Promise<Order | undefined> {
    const connection = await createConnection();
    try {
      const [orderRows] = await connection.execute('SELECT * FROM orders WHERE id = ?', [id]);
      const orders = orderRows as any[];
      
      if (orders.length === 0) return undefined;
      
      const order = orders[0];
      const [itemRows] = await connection.execute(`
        SELECT * FROM order_items 
        WHERE order_id = ?
        ORDER BY id
      `, [id]);
      
      return {
        ...order,
        items: itemRows as OrderItem[]
      };
    } finally {
      await connection.end();
    }
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const connection = await createConnection();
    try {
      await connection.beginTransaction();
      
      // Insert order
      const [orderResult] = await connection.execute(`
        INSERT INTO orders (hotel_id, customer_name, customer_phone, table_number, total_amount, status, notes, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [order.hotel_id, order.customer_name, order.customer_phone, order.table_number, order.total_amount, order.status, order.notes]);
      
      const insertResult = orderResult as any;
      const orderId = insertResult.insertId;
      
      // Insert order items and collect them with IDs
      const orderItems: OrderItem[] = [];
      for (const item of order.items) {
        const [itemResult] = await connection.execute(`
          INSERT INTO order_items (order_id, menu_item_id, menu_item_name, quantity, price, special_instructions)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [orderId, item.menu_item_id, item.menu_item_name, item.quantity, item.price, item.special_instructions]);
        
        const itemInsertResult = itemResult as any;
        orderItems.push({
          id: itemInsertResult.insertId,
          order_id: orderId,
          menu_item_id: item.menu_item_id,
          menu_item_name: item.menu_item_name,
          quantity: item.quantity,
          price: item.price,
          special_instructions: item.special_instructions
        });
      }
      
      await connection.commit();
      
      return {
        id: orderId,
        hotel_id: order.hotel_id,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        table_number: order.table_number,
        items: orderItems,
        total_amount: order.total_amount,
        status: order.status || 'pending',
        notes: order.notes,
        created_at: new Date(),
        updated_at: new Date()
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      await connection.end();
    }
  }

  async updateOrderStatus(id: number, status: Order['status']): Promise<Order> {
    const connection = await createConnection();
    try {
      await connection.execute(`
        UPDATE orders 
        SET status = ?, updated_at = NOW()
        WHERE id = ?
      `, [status, id]);
      
      const order = await this.getOrderById(id);
      if (!order) throw new Error('Order not found');
      return order;
    } finally {
      await connection.end();
    }
  }

  async deleteOrder(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.beginTransaction();
      
      // Delete order items first
      await connection.execute('DELETE FROM order_items WHERE order_id = ?', [id]);
      
      // Delete order
      await connection.execute('DELETE FROM orders WHERE id = ?', [id]);
      
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      await connection.end();
    }
  }

  // Staff notification operations for MySQL
  async createStaffNotification(notification: InsertStaffNotification): Promise<StaffNotification> {
    const connection = await createConnection();
    try {
      const [result] = await connection.execute(
        `INSERT INTO staff_notifications (hotel_id, table_number, customer_name, message, status, created_at)
         VALUES (?, ?, ?, ?, 'pending', NOW())`,
        [notification.hotel_id, notification.table_number, notification.customer_name || null, notification.message]
      );
      
      const insertResult = result as any;
      const insertId = insertResult.insertId;
      
      const [rows] = await connection.execute(
        'SELECT * FROM staff_notifications WHERE id = ?',
        [insertId]
      );
      
      const notifications = rows as any[];
      return notifications[0];
    } finally {
      await connection.end();
    }
  }

  async getStaffNotificationsByHotel(hotelId: number): Promise<StaffNotification[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        `SELECT * FROM staff_notifications 
         WHERE hotel_id = ? AND status = 'pending'
         ORDER BY created_at DESC`,
        [hotelId]
      );
      return rows as StaffNotification[];
    } finally {
      await connection.end();
    }
  }

  async acknowledgeStaffNotification(id: number): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.execute(
        `UPDATE staff_notifications 
         SET status = 'acknowledged', acknowledged_at = NOW()
         WHERE id = ?`,
        [id]
      );
    } finally {
      await connection.end();
    }
  }

  async getHotelsBySlugPattern(pattern: string): Promise<any[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM hotels WHERE slug LIKE ?',
        [`${pattern}%`]
      );
      return rows as any[];
    } finally {
      await connection.end();
    }
  }

  async getHotelByPhone(phone: string): Promise<any | undefined> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT * FROM hotels WHERE phone = ?',
        [phone]
      );
      const hotels = rows as any[];
      return hotels.length > 0 ? hotels[0] : undefined;
    } finally {
      await connection.end();
    }
  }

  async updateHotelPassword(id: number, hashedPassword: string): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.execute(
        'UPDATE hotels SET password = ?, updated_at = NOW() WHERE id = ?',
        [hashedPassword, id]
      );
    } finally {
      await connection.end();
    }
  }

  async updateOrderPaymentStatus(orderId: number, paymentStatus: string, transactionId?: string): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.execute(
        'UPDATE orders SET payment_status = ?, payment_transaction_id = ?, updated_at = NOW() WHERE id = ?',
        [paymentStatus, transactionId || null, orderId]
      );
    } finally {
      await connection.end();
    }
  }

  async updateHotelPaymentSettings(hotelId: number, settings: {
    payment_mode: string;
    paytm_merchant_key?: string | null;
    payment_gateway_active: boolean;
  }): Promise<void> {
    const connection = await createConnection();
    try {
      await connection.execute(
        'UPDATE hotels SET payment_mode = ?, paytm_merchant_key = ?, payment_gateway_active = ? WHERE id = ?',
        [settings.payment_mode, settings.paytm_merchant_key, settings.payment_gateway_active, hotelId]
      );
    } finally {
      await connection.end();
    }
  }

  async searchOrdersByCustomerName(customerName: string, hotelId: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        `SELECT o.*, 
         GROUP_CONCAT(
           JSON_OBJECT(
             'id', oi.id,
             'menu_item_id', oi.menu_item_id,
             'quantity', oi.quantity,
             'unit_price', oi.unit_price,
             'total_price', oi.total_price,
             'special_instructions', oi.special_instructions
           )
         ) as order_items
         FROM orders o
         LEFT JOIN order_items oi ON o.id = oi.order_id
         WHERE o.hotel_id = ? AND o.customer_name LIKE ?
         GROUP BY o.id
         ORDER BY o.created_at DESC
         LIMIT 5`,
        [hotelId, `%${customerName}%`]
      );
      
      const orders = (rows as any[]).map(row => ({
        ...row,
        items: row.order_items ? JSON.parse(`[${row.order_items}]`) : []
      }));
      
      return orders;
    } finally {
      await connection.end();
    }
  }

  async searchOrdersByCustomerNameAndPhone(customerName: string, customerPhone: string, hotelId: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        `SELECT o.*, 
         GROUP_CONCAT(
           JSON_OBJECT(
             'id', oi.id,
             'menu_item_id', oi.menu_item_id,
             'quantity', oi.quantity,
             'unit_price', oi.unit_price,
             'total_price', oi.total_price,
             'special_instructions', oi.special_instructions
           )
         ) as order_items
         FROM orders o
         LEFT JOIN order_items oi ON o.id = oi.order_id
         WHERE o.hotel_id = ? AND LOWER(o.customer_name) = LOWER(?) AND o.customer_phone = ?
         GROUP BY o.id
         ORDER BY o.created_at DESC
         LIMIT 5`,
        [hotelId, customerName, customerPhone]
      );
      
      const orders = (rows as any[]).map(row => ({
        ...row,
        items: row.order_items ? JSON.parse(`[${row.order_items}]`) : []
      }));
      
      return orders;
    } finally {
      await connection.end();
    }
  }

  async getRecentOrdersByCustomer(customerName: string, customerPhone: string, hotelId: number, hoursBack: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        `SELECT o.*, 
         GROUP_CONCAT(
           JSON_OBJECT(
             'id', oi.id,
             'menu_item_id', oi.menu_item_id,
             'quantity', oi.quantity,
             'unit_price', oi.unit_price,
             'total_price', oi.total_price,
             'special_instructions', oi.special_instructions
           )
         ) as order_items
         FROM orders o
         LEFT JOIN order_items oi ON o.id = oi.order_id
         WHERE o.hotel_id = ? AND LOWER(o.customer_name) = LOWER(?) 
         AND o.customer_phone = ? 
         AND o.created_at > DATE_SUB(NOW(), INTERVAL ? HOUR)
         GROUP BY o.id
         ORDER BY o.created_at DESC`,
        [hotelId, customerName, customerPhone, hoursBack]
      );
      
      const orders = (rows as any[]).map(row => ({
        ...row,
        items: row.order_items ? JSON.parse(`[${row.order_items}]`) : []
      }));
      
      return orders;
    } finally {
      await connection.end();
    }
  }

  async getMergeableOrdersForHotel(hotelId: number, customerPhone: string, hoursBack: number): Promise<Order[]> {
    const connection = await createConnection();
    try {
      const [rows] = await connection.execute(
        `SELECT o.*, 
         GROUP_CONCAT(
           JSON_OBJECT(
             'id', oi.id,
             'menu_item_id', oi.menu_item_id,
             'quantity', oi.quantity,
             'unit_price', oi.unit_price,
             'total_price', oi.total_price,
             'special_instructions', oi.special_instructions
           )
         ) as order_items
         FROM orders o
         LEFT JOIN order_items oi ON o.id = oi.order_id
         WHERE o.hotel_id = ? AND o.customer_phone = ? 
         AND o.status = 'pending'
         AND o.created_at > DATE_SUB(NOW(), INTERVAL ? HOUR)
         GROUP BY o.id
         ORDER BY o.created_at DESC`,
        [hotelId, customerPhone, hoursBack]
      );
      
      const orders = (rows as any[]).map(row => ({
        ...row,
        items: row.order_items ? JSON.parse(`[${row.order_items}]`) : []
      }));
      
      return orders;
    } finally {
      await connection.end();
    }
  }
}

// Use MemStorage for development when MySQL is not available
// Switch to MySQLStorage when deploying to Hostinger
const USE_MYSQL = process.env.USE_MYSQL === 'true';

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private admins: Map<number, Admin> = new Map();
  private hotels: Map<number, any> = new Map();
  private menuCategories: Map<number, MenuCategory> = new Map();
  private menuItems: Map<number, MenuItem> = new Map();

  private orders: Map<number, Order> = new Map();
  private orderItems: Map<number, OrderItem> = new Map();
  private currentUserId = 1;
  private currentAdminId = 1;
  private currentHotelId = 1;
  private currentCategoryId = 1;
  private currentItemId = 1;

  private currentOrderId = 1;
  private currentOrderItemId = 1;

  constructor() {
    // Production-ready storage - no sample data
    this.currentHotelId = 1;
    this.currentCategoryId = 1;
    this.currentItemId = 1;
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Admin operations
  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    return Array.from(this.admins.values()).find(admin => admin.email === email);
  }

  async getAdminById(id: number): Promise<Admin | undefined> {
    return this.admins.get(id);
  }

  async createAdmin(insertAdmin: InsertAdmin): Promise<Admin> {
    const id = this.currentAdminId++;
    const admin: Admin = {
      ...insertAdmin,
      id,
      createdAt: new Date(),
      lastLogin: null
    };
    this.admins.set(id, admin);
    return admin;
  }

  async updateAdminLastLogin(id: number): Promise<void> {
    const admin = this.admins.get(id);
    if (admin) {
      admin.lastLogin = new Date();
      this.admins.set(id, admin);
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
    const hotels = Array.from(this.hotels.values());
    const activeHotels = hotels.filter(h => h.status === 'active').length;
    const pendingHotels = hotels.filter(h => h.status === 'pending').length;
    const recentHotels = hotels
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);

    return {
      totalHotels: hotels.length,
      activeHotels,
      pendingHotels,
      totalMenuItems: Array.from(this.menuItems.values()).length,
      totalQRScans: 0, // Real data from usage
      recentHotels
    };
  }

  // Hotel operations
  async getAllHotels(): Promise<any[]> {
    return Array.from(this.hotels.values())
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map(hotel => ({
        ...hotel,
        categories_count: Array.from(this.menuCategories.values()).filter(cat => cat.hotel_id === hotel.id).length,
        menu_items_count: Array.from(this.menuItems.values()).filter(item => item.hotel_id === hotel.id).length
      }));
  }

  async getHotelById(id: number): Promise<any | undefined> {
    return this.hotels.get(id);
  }

  async getHotelBySlug(slug: string): Promise<any | undefined> {
    return Array.from(this.hotels.values()).find(hotel => hotel.slug === slug);
  }

  async getHotelByName(name: string): Promise<any | undefined> {
    return Array.from(this.hotels.values()).find(hotel => hotel.name === name);
  }

  async createHotel(hotel: any): Promise<any> {
    const id = this.currentHotelId++;
    const newHotel = {
      ...hotel,
      id,
      created_at: new Date(),
      updated_at: new Date(),
      total_views: 0,
      priority: hotel.priority || 0,
      payment_amount: hotel.payment_amount || 0
    };
    this.hotels.set(id, newHotel);
    return newHotel;
  }

  async updateHotel(id: number, hotel: any): Promise<any> {
    const existingHotel = this.hotels.get(id);
    if (existingHotel) {
      const updatedHotel = {
        ...existingHotel,
        ...hotel,
        id,
        updated_at: new Date()
      };
      this.hotels.set(id, updatedHotel);
      return updatedHotel;
    }
    throw new Error('Hotel not found');
  }

  async updateHotelPassword(id: number, hashedPassword: string): Promise<void> {
    const existingHotel = this.hotels.get(id);
    if (existingHotel) {
      const updatedHotel = {
        ...existingHotel,
        password: hashedPassword,
        updated_at: new Date()
      };
      this.hotels.set(id, updatedHotel);
      return;
    }
    throw new Error('Hotel not found');
  }

  async deleteHotel(id: number): Promise<void> {
    this.hotels.delete(id);
  }

  // Hotel dashboard statistics
  async getHotelDashboardStats(hotelId: number): Promise<{
    totalMenuItems: number;
    totalCategories: number;
    totalViews: number;
    recentMenuItems: any[];
    recentCategories: any[];
  }> {
    const categories = Array.from(this.menuCategories.values()).filter(c => c.hotel_id === hotelId);
    const items = Array.from(this.menuItems.values()).filter(i => i.hotel_id === hotelId);
    const hotel = this.hotels.get(hotelId);
    
    const recentItems = items
      .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
      .slice(0, 4)
      .map(item => {
        const category = categories.find(c => c.id === item.category_id);
        return {
          id: item.id,
          name: item.name,
          category: category?.name || 'Unknown',
          price: `₹${item.price}`,
          addedAt: this.formatTimeAgo(item.created_at)
        };
      });

    const recentCategories = categories
      .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
      .slice(0, 2)
      .map(category => {
        const itemCount = items.filter(i => i.category_id === category.id).length;
        return {
          id: category.id,
          name: category.name,
          itemCount,
          addedAt: this.formatTimeAgo(category.created_at)
        };
      });

    return {
      totalMenuItems: items.length,
      totalCategories: categories.length,
      totalViews: hotel?.total_views || 0,
      recentMenuItems: recentItems,
      recentCategories: recentCategories
    };
  }

  private formatTimeAgo(date: Date): string {
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);
    
    if (diffInDays > 0) {
      return diffInDays === 1 ? '1 day ago' : `${diffInDays} days ago`;
    } else if (diffInHours > 0) {
      return diffInHours === 1 ? '1 hour ago' : `${diffInHours} hours ago`;
    } else {
      return 'Just now';
    }
  }

  // Menu category operations
  async getMenuCategoriesByHotel(hotelId: number): Promise<MenuCategory[]> {
    return Array.from(this.menuCategories.values())
      .filter(category => category.hotel_id === hotelId)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  async createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory> {
    const id = this.currentCategoryId++;
    const newCategory: MenuCategory = {
      ...category,
      id,
      created_at: new Date(),
      updated_at: new Date()
    };
    this.menuCategories.set(id, newCategory);
    return newCategory;
  }

  async updateMenuCategory(id: number, category: Partial<InsertMenuCategory>): Promise<MenuCategory> {
    const existingCategory = this.menuCategories.get(id);
    if (!existingCategory) {
      throw new Error('Category not found');
    }
    
    const updatedCategory = {
      ...existingCategory,
      ...category,
      id,
      updated_at: new Date()
    };
    this.menuCategories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteMenuCategory(id: number): Promise<void> {
    this.menuCategories.delete(id);
    // Also delete items in this category
    const itemsToDelete = Array.from(this.menuItems.values()).filter(item => item.category_id === id);
    itemsToDelete.forEach(item => this.menuItems.delete(item.id));
  }

  // Menu item operations
  async getMenuItemsByHotel(hotelId: number): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values())
      .filter(item => item.hotel_id === hotelId)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  async getMenuItemsByCategory(categoryId: number): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values())
      .filter(item => item.category_id === categoryId)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const id = this.currentItemId++;
    const newItem: MenuItem = {
      ...item,
      id,
      created_at: new Date(),
      updated_at: new Date()
    };
    this.menuItems.set(id, newItem);
    return newItem;
  }

  async updateMenuItem(id: number, item: Partial<InsertMenuItem>): Promise<MenuItem> {
    const existingItem = this.menuItems.get(id);
    if (!existingItem) {
      throw new Error('Item not found');
    }
    
    const updatedItem = {
      ...existingItem,
      ...item,
      id,
      updated_at: new Date()
    };
    this.menuItems.set(id, updatedItem);
    return updatedItem;
  }

  async deleteMenuItem(id: number): Promise<void> {
    this.menuItems.delete(id);
  }



  // Order operations
  async getOrdersByHotel(hotelId: number): Promise<Order[]> {
    const orders = Array.from(this.orders.values()).filter(order => order.hotel_id === hotelId);
    
    // Include order items for each order
    const ordersWithItems = orders.map(order => {
      const orderItems = Array.from(this.orderItems.values()).filter(item => item.order_id === order.id);
      return {
        ...order,
        items: orderItems
      };
    });
    
    return ordersWithItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async getOrderById(id: number): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) {
      return undefined;
    }
    
    const orderItems = Array.from(this.orderItems.values()).filter(item => item.order_id === order.id);
    return {
      ...order,
      items: orderItems
    };
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = this.currentOrderId++;
    const now = new Date();
    
    // Create order items with IDs and fetch menu item names
    const orderItems: OrderItem[] = order.items.map(item => {
      const menuItem = this.menuItems.get(item.menu_item_id);
      return {
        id: this.currentOrderItemId++,
        order_id: id,
        menu_item_id: item.menu_item_id,
        menu_item_name: menuItem?.name || `Item ${item.menu_item_id}`,
        quantity: item.quantity,
        price: item.price,
        special_instructions: item.special_instructions,
      };
    });
    
    // Store order items
    orderItems.forEach(item => this.orderItems.set(item.id, item));
    
    const newOrder: Order = {
      id,
      hotel_id: order.hotel_id,
      customer_name: order.customer_name,
      customer_phone: order.customer_phone,
      table_number: order.table_number,
      items: orderItems,
      total_amount: order.total_amount,
      status: order.status || 'pending',
      notes: order.notes,
      created_at: now,
      updated_at: now
    };
    
    this.orders.set(id, newOrder);
    return newOrder;
  }

  async updateOrderStatus(id: number, status: Order['status']): Promise<Order> {
    const order = this.orders.get(id);
    if (!order) {
      throw new Error('Order not found');
    }
    
    const updatedOrder = {
      ...order,
      status,
      updated_at: new Date()
    };
    
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  async deleteOrder(id: number): Promise<void> {
    const order = this.orders.get(id);
    if (order) {
      // Delete associated order items
      order.items.forEach(item => this.orderItems.delete(item.id));
      // Delete order
      this.orders.delete(id);
    }
  }

  async updateOrderPaymentStatus(orderId: number, paymentStatus: string, transactionId?: string): Promise<void> {
    const order = this.orders.get(orderId);
    if (order) {
      order.payment_status = paymentStatus;
      order.payment_transaction_id = transactionId || null;
      order.updated_at = new Date();
    }
  }

  async updateHotelPaymentSettings(hotelId: number, settings: {
    payment_mode: string;
    paytm_merchant_key?: string | null;
    payment_gateway_active: boolean;
  }): Promise<void> {
    const hotel = this.hotels.get(hotelId);
    if (hotel) {
      hotel.payment_mode = settings.payment_mode;
      hotel.paytm_merchant_key = settings.paytm_merchant_key;
      hotel.payment_gateway_active = settings.payment_gateway_active;
      hotel.updated_at = new Date();
    }
  }

  async getHotelByPhone(phone: string): Promise<any | undefined> {
    // Normalize phone number for search
    const normalizedPhone = phone.replace(/\D/g, '');
    
    return Array.from(this.hotels.values()).find(hotel => {
      if (!hotel.phone) return false;
      const hotelPhone = hotel.phone.replace(/\D/g, '');
      return hotelPhone.includes(normalizedPhone) || 
             hotelPhone.includes(`91${normalizedPhone}`) || 
             hotelPhone.includes(`0${normalizedPhone}`);
    });
  }

  async searchOrdersByCustomerName(customerName: string, hotelId: number): Promise<Order[]> {
    // In-memory implementation for MySQL storage
    return Array.from(this.orders.values())
      .filter(order => 
        order.hotel_id === hotelId && 
        order.customer_name.toLowerCase().includes(customerName.toLowerCase())
      )
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);
  }

  async searchOrdersByCustomerNameAndPhone(customerName: string, customerPhone: string, hotelId: number): Promise<Order[]> {
    return Array.from(this.orders.values())
      .filter(order => 
        order.hotel_id === hotelId && 
        order.customer_name.toLowerCase() === customerName.toLowerCase() &&
        order.customer_phone === customerPhone
      )
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);
  }

  async getRecentOrdersByCustomer(customerName: string, customerPhone: string, hotelId: number, hoursBack: number): Promise<Order[]> {
    const cutoffTime = new Date(Date.now() - (hoursBack * 60 * 60 * 1000));
    return Array.from(this.orders.values())
      .filter(order => 
        order.hotel_id === hotelId && 
        order.customer_name.toLowerCase() === customerName.toLowerCase() &&
        order.customer_phone === customerPhone &&
        new Date(order.created_at) > cutoffTime
      )
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async getMergeableOrdersForHotel(hotelId: number, customerPhone: string, hoursBack: number): Promise<Order[]> {
    const cutoffTime = new Date(Date.now() - (hoursBack * 60 * 60 * 1000));
    return Array.from(this.orders.values())
      .filter(order => 
        order.hotel_id === hotelId && 
        order.customer_phone === customerPhone &&
        order.status === 'pending' &&
        new Date(order.created_at) > cutoffTime
      )
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async getPendingOrdersByCustomer(customerName: string, customerPhone: string | null, hotelId: number): Promise<Order[]> {
    return Array.from(this.orders.values())
      .filter(order => {
        if (order.hotel_id !== hotelId || order.status !== 'pending') return false;
        if (order.customer_name.toLowerCase().trim() !== customerName.toLowerCase().trim()) return false;
        if (customerPhone && order.customer_phone !== customerPhone) return false;
        return true;
      })
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }

  async consolidateOrders(newOrder: InsertOrder, pendingOrderIds: number[]): Promise<number> {
    // Get pending orders to consolidate
    const pendingOrders = pendingOrderIds
      .map(id => this.orders.get(id))
      .filter(order => order && order.status === 'pending') as Order[];

    if (pendingOrders.length === 0) {
      throw new Error('No valid pending orders found to consolidate');
    }

    // Calculate consolidated total
    const pendingTotal = pendingOrders.reduce((sum, order) => sum + order.total_amount, 0);
    const consolidatedTotal = newOrder.total_amount + pendingTotal;

    // Create consolidated order
    const consolidatedOrder = await this.createOrder({
      ...newOrder,
      total_amount: consolidatedTotal
    });

    // Move items from pending orders to consolidated order
    for (const pendingOrder of pendingOrders) {
      for (const item of pendingOrder.items) {
        const newItem: OrderItem = {
          ...item,
          id: this.currentOrderItemId++,
          order_id: consolidatedOrder.id
        };
        this.orderItems.set(newItem.id, newItem);
        consolidatedOrder.items.push(newItem);
      }
      // Delete old order
      await this.deleteOrder(pendingOrder.id);
    }

    // Update consolidated order
    this.orders.set(consolidatedOrder.id, consolidatedOrder);
    
    return consolidatedOrder.id;
  }

  // Staff notification operations for MemStorage
  private staffNotifications: Map<number, StaffNotification> = new Map();
  private currentStaffNotificationId = 1;

  async createStaffNotification(notification: InsertStaffNotification): Promise<StaffNotification> {
    const id = this.currentStaffNotificationId++;
    const newNotification: StaffNotification = {
      id,
      hotel_id: notification.hotel_id,
      table_number: notification.table_number,
      customer_name: notification.customer_name,
      message: notification.message,
      status: 'pending',
      created_at: new Date()
    };
    
    this.staffNotifications.set(id, newNotification);
    return newNotification;
  }

  async getStaffNotificationsByHotel(hotelId: number): Promise<StaffNotification[]> {
    return Array.from(this.staffNotifications.values())
      .filter(notification => 
        notification.hotel_id === hotelId && 
        notification.status === 'pending'
      )
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async acknowledgeStaffNotification(id: number): Promise<void> {
    const notification = this.staffNotifications.get(id);
    if (notification) {
      notification.status = 'acknowledged';
      notification.acknowledged_at = new Date();
    }
  }

  async getHotelsBySlugPattern(pattern: string): Promise<any[]> {
    return Array.from(this.hotels.values())
      .filter(hotel => hotel.slug.startsWith(pattern));
  }
}

// Import PostgreSQL storage
import { PostgreSQLStorage } from "./storage-postgresql";

// Production-ready storage configuration

// Use PostgreSQL by default if DATABASE_URL is set, otherwise fallback to memory
const USE_POSTGRESQL = process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('postgresql');

console.log('🔧 Storage Configuration:', {
  USE_POSTGRESQL: !!USE_POSTGRESQL,
  USE_MYSQL,
  DATABASE_URL: process.env.DATABASE_URL ? 'Set (PostgreSQL)' : 'Not set',
  storageType: USE_POSTGRESQL ? 'PostgreSQL' : (USE_MYSQL ? 'MySQL' : 'Memory')
});

export const storage = USE_POSTGRESQL ? new PostgreSQLStorage() : (USE_MYSQL ? new MySQLStorage() : new MemStorage());
