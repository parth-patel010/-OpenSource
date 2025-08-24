import { createConnection, initDatabase } from './db';
import bcrypt from 'bcryptjs';

async function seedDatabase() {
  console.log('🌱 Starting PostgreSQL database seeding...');
  
  try {
    // Initialize database tables
    await initDatabase();
    console.log('✅ Database tables created successfully');

    const connection = await createConnection();

    // Create default admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    try {
      const result = await connection`
        INSERT INTO admins (email, password_hash, created_at) 
        VALUES ('admin@qrmenu.com', ${hashedPassword}, NOW())
        ON CONFLICT (email) DO NOTHING
        RETURNING id, email
      `;
      
      if (result.length > 0) {
        console.log('✅ Admin user created:', result[0].email);
      } else {
        console.log('ℹ️ Admin user already exists');
      }
    } catch (error) {
      console.log('ℹ️ Admin user already exists or error:', error.message);
    }

    // Create sample hotel
    try {
      const hotelResult = await connection`
        INSERT INTO hotels (name, slug, password, address, phone, email, description, status, total_views, priority, payment_amount) 
        VALUES ('Grand Palace Hotel', 'grand-palace', ${hashedPassword}, '123 Main Street, Mumbai', '+91-98765-43210', 'info@grandpalace.com', 'Luxury dining experience with authentic Indian cuisine', 'active', 125, 5, 2999.00)
        ON CONFLICT (slug) DO NOTHING
        RETURNING id, name, slug
      `;
      
      if (hotelResult.length > 0) {
        console.log('✅ Sample hotel created:', hotelResult[0].name);
        
        const hotelId = hotelResult[0].id;
        
        // Create sample categories
        const categoryResult = await connection`
          INSERT INTO menu_categories (hotel_id, name, description, sort_order) 
          VALUES 
            (${hotelId}, 'Appetizers', 'Start your meal with these delicious options', 1),
            (${hotelId}, 'Main Course', 'Our signature dishes and specialties', 2),
            (${hotelId}, 'Desserts', 'Sweet endings to your perfect meal', 3),
            (${hotelId}, 'Beverages', 'Refreshing drinks and cocktails', 4)
          ON CONFLICT DO NOTHING
          RETURNING id, name
        `;
        
        if (categoryResult.length > 0) {
          console.log('✅ Sample categories created:', categoryResult.map(c => c.name).join(', '));
          
          // Create sample menu items
          const appetizerId = categoryResult.find(c => c.name === 'Appetizers')?.id;
          const mainCourseId = categoryResult.find(c => c.name === 'Main Course')?.id;
          
          if (appetizerId && mainCourseId) {
            const menuItemsResult = await connection`
              INSERT INTO menu_items (hotel_id, category_id, name, description, price, is_available, sort_order) 
              VALUES 
                (${hotelId}, ${appetizerId}, 'Samosa Chaat', 'Crispy samosas topped with chutneys and yogurt', 180.00, true, 1),
                (${hotelId}, ${appetizerId}, 'Paneer Tikka', 'Grilled cottage cheese with Indian spices', 280.00, true, 2),
                (${hotelId}, ${mainCourseId}, 'Butter Chicken', 'Creamy tomato-based chicken curry', 450.00, true, 1),
                (${hotelId}, ${mainCourseId}, 'Dal Makhani', 'Rich and creamy black lentil curry', 320.00, true, 2),
                (${hotelId}, ${mainCourseId}, 'Biryani Special', 'Aromatic basmati rice with tender meat', 520.00, true, 3)
              ON CONFLICT DO NOTHING
              RETURNING id, name, price
            `;
            
            if (menuItemsResult.length > 0) {
              console.log('✅ Sample menu items created:', menuItemsResult.length, 'items');
            }
          }
        }
      } else {
        console.log('ℹ️ Sample hotel already exists');
      }
    } catch (error) {
      console.log('ℹ️ Sample hotel setup error:', error.message);
    }

    // Test connection to external backend URL
    const backendUrl = process.env.BACKEND_URL;
    if (backendUrl) {
      try {
        console.log('🔗 Testing connection to external backend:', backendUrl);
        const response = await fetch(backendUrl);
        if (response.ok) {
          console.log('✅ External backend is accessible');
        } else {
          console.log('⚠️ External backend responded with status:', response.status);
        }
      } catch (error) {
        console.log('⚠️ Could not connect to external backend:', error.message);
      }
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log('📝 Admin Login: admin@qrmenu.com / admin123');
    console.log('🏨 Hotel Login: Grand Palace Hotel / admin123');
    
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { seedDatabase };