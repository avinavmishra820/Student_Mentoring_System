const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
dotenv.config();

const Admin = require("./src/models/Admin");

async function createOrUpdateAdmin() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_DB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log("✓ Connected to MongoDB\n");

        // Admin credentials
        const adminEmail = "admin@gmail.com";
        const adminPassword = "admin@123"; // Simple password for testing
        
        console.log("Setting up admin account:");
        console.log(`  Email: ${adminEmail}`);
        console.log(`  Password: ${adminPassword}\n`);

        // Check if admin exists
        let admin = await Admin.findOne({ email: adminEmail });

        if (admin) {
            console.log("Updating existing admin...");
            // Update password
            admin.password = await bcrypt.hash(adminPassword, 8);
            admin.isEmailVerified = true;
            await admin.save();
            console.log("✓ Admin password updated!\n");
        } else {
            console.log("Creating new admin...");
            // Create new admin
            const hashedPassword = await bcrypt.hash(adminPassword, 8);
            admin = new Admin({
                email: adminEmail,
                password: hashedPassword,
                firstname: "Admin",
                lastname: "User",
                isEmailVerified: true,
            });
            await admin.save();
            console.log("✓ Admin account created!\n");
        }

        // Test the login
        console.log("Testing login...");
        const testAdmin = await Admin.findByCredentials(adminEmail, adminPassword);
        const token = await testAdmin.generateAuthToken();
        
        console.log("✓ Login test successful!\n");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("📧 Email:    ", adminEmail);
        console.log("🔑 Password: ", adminPassword);
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        console.log("👉 Use these credentials to login at: http://localhost:3000\n");

        await mongoose.connection.close();

    } catch (error) {
        console.error("✗ Error:", error.message);
        console.error("\nFull error:", error);
        process.exit(1);
    }
}

createOrUpdateAdmin();
