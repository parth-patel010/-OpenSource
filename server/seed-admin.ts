import bcrypt from "bcryptjs";
import { storage } from "./storage";

async function seedAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await storage.getAdminByEmail("admin@example.com");
    
    if (existingAdmin) {
      console.log("Admin user already exists");
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash("admin123", 10);

    // Create admin user
    const admin = await storage.createAdmin({
      email: "admin@example.com",
      password: hashedPassword,
    });

    console.log("Admin user created successfully:", {
      id: admin.id,
      email: admin.email,
    });
  } catch (error) {
    console.error("Error seeding admin user:", error);
  }
}

// Run the seed function
seedAdmin().then(() => {
  console.log("Seeding completed");
  process.exit(0);
}).catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});