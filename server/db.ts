import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import bcrypt from 'bcryptjs';

// PostgreSQL connection configuration for Neon Database
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required');
}

const client = postgres(connectionString, {
  ssl: 'require',
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
});

export const db = drizzle(client);

export const createConnection = async () => {
  return client;
};

// Initialize database with required tables
export const initDatabase = async () => {
  const connection = await createConnection();
  
  try {
    // Create sessions table for PostgreSQL (connect-pg-simple format)
    await connection`
      CREATE TABLE IF NOT EXISTS sessions (
        sid varchar NOT NULL COLLATE "default",
        sess json NOT NULL,
        expire timestamp(6) NOT NULL,
        PRIMARY KEY (sid)
      )
    `;
    
    // Create admins table
    await connection`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        email varchar(255) NOT NULL UNIQUE,
        password_hash varchar(255) NOT NULL,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        last_login timestamp NULL
      )
    `;
    
    // Create users table (for hotels/customers)
    await connection`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username varchar(255) NOT NULL UNIQUE,
        password varchar(255) NOT NULL
      )
    `;
    
    // Create hotels table
    await connection`
      CREATE TABLE IF NOT EXISTS hotels (
        id SERIAL PRIMARY KEY,
        name varchar(255) NOT NULL,
        slug varchar(255) NOT NULL UNIQUE,
        password varchar(255) NOT NULL,
        logo varchar(500),
        address text,
        phone varchar(50),
        email varchar(255),
        website varchar(500),
        description text,
        menu_url varchar(500),
        total_views integer DEFAULT 0,
        priority integer DEFAULT 0,
        payment_amount decimal(10,2) DEFAULT 0,
        status varchar(20) DEFAULT 'pending',
        payment_mode varchar(50) DEFAULT 'cash_only',
        paytm_merchant_key text,
        payment_gateway_active boolean DEFAULT false,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Add payment columns if they don't exist (for existing databases)
    try {
      await connection`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS payment_mode varchar(50) DEFAULT 'cash_only'`;
      await connection`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS paytm_merchant_key text`;
      await connection`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS payment_gateway_active boolean DEFAULT false`;
    } catch (error) {
      // Columns might already exist
    }

    // Add template columns if they don't exist (for menu design templates)
    try {
      await connection`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS template_theme varchar(50) DEFAULT 'classic'`;
      await connection`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS template_colors text`;
    } catch (error) {
      // Columns might already exist
    }

    // Add GST columns if they don't exist (for tax management)
    try {
      await connection`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS gst_enabled boolean DEFAULT false`;
      await connection`ALTER TABLE hotels ADD COLUMN IF NOT EXISTS gst_percentage decimal(5,2) DEFAULT 0.00`;
    } catch (error) {
      // Columns might already exist
    }
    
    // Create menu_categories table  
    await connection`
      CREATE TABLE IF NOT EXISTS menu_categories (
        id SERIAL PRIMARY KEY,
        hotel_id integer REFERENCES hotels(id) ON DELETE CASCADE,
        name varchar(255) NOT NULL,
        description text,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    // Add sort_order column if it doesn't exist
    try {
      await connection`
        ALTER TABLE menu_categories ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0
      `;
    } catch (error) {
      // Column might already exist
    }
    
    // Create menu_items table
    await connection`
      CREATE TABLE IF NOT EXISTS menu_items (
        id SERIAL PRIMARY KEY,
        hotel_id integer REFERENCES hotels(id) ON DELETE CASCADE,
        category_id integer REFERENCES menu_categories(id) ON DELETE CASCADE,
        name varchar(255) NOT NULL,
        description text,
        price decimal(10,2) NOT NULL,
        image_url varchar(500),
        veg_type varchar(20) DEFAULT 'veg' CHECK (veg_type IN ('veg', 'non-veg', 'semi-veg')),
        sort_order integer DEFAULT 0,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Add veg_type column if it doesn't exist (for existing tables)
    await connection`
      ALTER TABLE menu_items 
      ADD COLUMN IF NOT EXISTS veg_type varchar(20) DEFAULT 'veg' 
      CHECK (veg_type IN ('veg', 'non-veg', 'semi-veg'))
    `;
    
    // Add sort_order column to menu_items if it doesn't exist
    try {
      await connection`
        ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS sort_order integer DEFAULT 0
      `;
    } catch (error) {
      // Column might already exist
    }
    
    // Create menu_images table
    await connection`
      CREATE TABLE IF NOT EXISTS menu_images (
        id SERIAL PRIMARY KEY,
        hotel_id integer REFERENCES hotels(id) ON DELETE CASCADE,
        image_url text NOT NULL,
        image_name varchar(255) NOT NULL,
        file_size bigint NOT NULL,
        sort_order integer DEFAULT 0,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    // Create orders table
    await connection`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        hotel_id integer REFERENCES hotels(id) ON DELETE CASCADE,
        customer_name varchar(255),
        customer_phone varchar(20),
        table_number integer,
        total_amount decimal(10,2) NOT NULL,
        status varchar(20) DEFAULT 'pending',
        notes text,
        payment_method varchar(20) DEFAULT 'cash',
        payment_status varchar(20) DEFAULT 'cash_on_delivery',
        payment_transaction_id varchar(255),
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Add payment columns to orders if they don't exist (for existing databases)
    try {
      await connection`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method varchar(20) DEFAULT 'cash'`;
      await connection`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status varchar(20) DEFAULT 'cash_on_delivery'`;
      await connection`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_transaction_id varchar(255)`;
    } catch (error) {
      // Columns might already exist
    }
    
    // Create order_items table
    await connection`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id integer REFERENCES orders(id) ON DELETE CASCADE,
        menu_item_id integer REFERENCES menu_items(id) ON DELETE CASCADE,
        quantity integer NOT NULL DEFAULT 1,
        unit_price decimal(10,2) NOT NULL,
        total_price decimal(10,2) NOT NULL,
        special_instructions text,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    console.log('Orders and order_items tables created successfully');
    
    // Update menu_items image_url to text
    try {
      await connection`
        ALTER TABLE menu_items ALTER COLUMN image_url TYPE text
      `;
    } catch (error) {
      // Column might already be text type
    }
    
    // Create qr_codes table
    await connection`
      CREATE TABLE IF NOT EXISTS qr_codes (
        id SERIAL PRIMARY KEY,
        hotel_id integer REFERENCES hotels(id) ON DELETE CASCADE,
        qr_type varchar(50) NOT NULL,
        scan_count integer DEFAULT 0,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    // Add scan_count column if it doesn't exist
    try {
      await connection`
        ALTER TABLE qr_codes ADD COLUMN IF NOT EXISTS scan_count integer DEFAULT 0
      `;
    } catch (error) {
      // Column might already exist
    }
    
    // Create menu_visits table for tracking menu page visits
    await connection`
      CREATE TABLE IF NOT EXISTS menu_visits (
        id SERIAL PRIMARY KEY,
        hotel_id integer REFERENCES hotels(id) ON DELETE CASCADE,
        visited_at timestamp DEFAULT CURRENT_TIMESTAMP,
        user_agent text,
        ip_address varchar(45)
      )
    `;
    
    // Create order_feedback table for customer feedback
    await connection`
      CREATE TABLE IF NOT EXISTS order_feedback (
        id SERIAL PRIMARY KEY,
        order_id integer REFERENCES orders(id) ON DELETE CASCADE,
        hotel_id integer REFERENCES hotels(id) ON DELETE CASCADE,
        customer_name varchar(255),
        customer_phone varchar(20),
        rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
        feedback_text text,
        order_items_feedback text,
        created_at timestamp DEFAULT CURRENT_TIMESTAMP
      )
    `;
    
    // Remove is_available column from menu_items if it exists
    try {
      await connection`ALTER TABLE menu_items DROP COLUMN IF EXISTS is_available`;
    } catch (error) {
      // Column might not exist
    }
    
    // Create default admin account if it doesn't exist
    try {
      const hashedPassword = await bcrypt.hash('eatnsay@1912', 10);
      
      await connection`
        INSERT INTO admins (email, password_hash) 
        VALUES ('eatnsay.admin@gmail.com', ${hashedPassword})
        ON CONFLICT (email) DO NOTHING
      `;
      console.log('Default admin account created/verified');
    } catch (error) {
      console.log('Admin account setup error (might already exist):', error instanceof Error ? error.message : 'Unknown error');
    }
    
    console.log('PostgreSQL database tables initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
};