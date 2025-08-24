import { z } from "zod";

// Type definitions for MySQL compatibility
export interface User {
  id: number;
  username: string;
  password: string;
}

export interface Admin {
  id: number;
  email: string;
  password_hash: string;
  created_at: Date | null;
  last_login: Date | null;
}

export interface Hotel {
  id: number;
  name: string;
  slug: string;
  password: string;
  logo?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  description?: string;
  menu_url?: string;
  total_views: number;
  priority: number;
  payment_amount: number;
  status: 'active' | 'inactive' | 'pending';
  // Payment settings
  payment_mode: 'cash_only' | 'online_payment';
  paytm_merchant_key?: string;
  payment_gateway_active: boolean;
  // Template settings
  template_theme?: string;
  template_colors?: string;
  // GST settings
  gst_enabled: boolean;
  gst_percentage?: number;
  last_order_number: number; // Track last order number for this hotel
  created_at: Date;
  updated_at: Date;
}

export interface MenuCategory {
  id: number;
  hotel_id: number;
  name: string;
  description?: string;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export interface MenuItem {
  id: number;
  hotel_id: number;
  category_id: number;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  veg_type: 'veg' | 'non-veg' | 'semi-veg';
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}



export interface Order {
  id: number;
  hotel_id: number;
  order_number: number; // Hotel-specific order sequence
  customer_name?: string;
  customer_phone?: string;
  table_number?: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  notes?: string;
  // Payment information
  payment_method: 'cash' | 'online';
  payment_status: 'pending' | 'success' | 'failed' | 'cash_on_delivery';
  payment_transaction_id?: string;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  quantity: number;
  unit_price: number;
  total_price: number;
  special_instructions?: string;
  created_at: Date;
}

export interface OrderFeedback {
  id: number;
  order_id: number;
  hotel_id: number;
  customer_name?: string;
  customer_phone?: string;
  rating: number; // 1-5 stars
  feedback_text?: string;
  order_items_feedback?: string; // JSON string of item-specific feedback
  created_at: Date;
}

export interface StaffNotification {
  id: number;
  hotel_id: number;
  table_number: string;
  customer_name?: string;
  message: string;
  status: 'pending' | 'acknowledged';
  created_at: Date;
  acknowledged_at?: Date;
}

// Zod schemas for validation
export const insertUserSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const insertAdminSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const adminLoginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const hotelLoginSchema = z.object({
  phone: z.string().min(10, "Phone number is required (minimum 10 digits)"),
  password: z.string().min(1, "Password is required"),
});

export const insertHotelSchema = z.object({
  name: z.string().min(1, "Hotel name is required"),
  slug: z.string().min(1, "Slug is required"),
  password: z.string().min(1, "Password is required"),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  website: z.string().optional().refine(val => !val || val === "" || z.string().url().safeParse(val).success, "Please enter a valid URL or leave empty"),
  description: z.string().optional(),
  status: z.enum(['active', 'inactive', 'pending']).default('pending'),
});

export const insertMenuCategorySchema = z.object({
  hotel_id: z.number(),
  name: z.string().min(1, "Category name is required"),
  description: z.string().optional(),
  sort_order: z.number().default(0),
});

export const insertMenuItemSchema = z.object({
  hotel_id: z.number(),
  category_id: z.number(),
  name: z.string().min(1, "Item name is required"),
  description: z.string().optional(),
  price: z.number().min(0, "Price must be positive"),
  image_url: z.string().url().optional(),
  is_available: z.boolean().default(true),
  sort_order: z.number().default(0),
});



export const insertOrderItemSchema = z.object({
  menu_item_id: z.number(),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  price: z.number().min(0, "Price must be positive"),
  special_instructions: z.string().optional(),
});

export const insertOrderSchema = z.object({
  hotel_id: z.number(),
  customer_name: z.string().min(1, "Customer name is required"),
  customer_phone: z.string().min(10, "Phone number is required (minimum 10 digits)"),
  table_number: z.number().nullable().optional(),
  items: z.array(insertOrderItemSchema).min(1, "At least one item is required"),
  total_amount: z.number().min(0, "Total amount must be positive"),
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']).default('pending'),
  notes: z.string().optional(),
  payment_method: z.enum(['cash', 'online']).default('cash'),
  payment_status: z.enum(['pending', 'success', 'failed', 'cash_on_delivery']).default('cash_on_delivery'),
  payment_transaction_id: z.string().optional(),
  consolidate_with_orders: z.array(z.number()).optional(),
});

// Payment settings schema
export const updatePaymentSettingsSchema = z.object({
  payment_mode: z.enum(['cash_only', 'online_payment']),
  paytm_merchant_key: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type InsertHotel = z.infer<typeof insertHotelSchema>;
export type InsertMenuCategory = z.infer<typeof insertMenuCategorySchema>;
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;

// Staff notification schema
export const insertStaffNotificationSchema = z.object({
  hotel_id: z.number(),
  table_number: z.string().min(1, "Table number is required"),
  customer_name: z.string().optional(),
  message: z.string().min(1, "Message is required"),
});

export type InsertStaffNotification = z.infer<typeof insertStaffNotificationSchema>;

// Order Feedback schemas
export const insertOrderFeedbackSchema = z.object({
  order_id: z.number(),
  hotel_id: z.number(),
  customer_name: z.string().optional(),
  customer_phone: z.string().optional(),
  rating: z.number().min(1).max(5),
  feedback_text: z.string().optional(),
  order_items_feedback: z.string().optional(),
});

export type InsertOrderFeedback = z.infer<typeof insertOrderFeedbackSchema>;
export type AdminLogin = z.infer<typeof adminLoginSchema>;
export type HotelLogin = z.infer<typeof hotelLoginSchema>;
