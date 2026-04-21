const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const Admin = require("./src/models/Admin");

async function testLogin() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_DB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log("✓ Connected to MongoDB\n");

        // Try to login with existing admin
        const email = "admin@gmail.com";
        const password = "admin@123"; // You mentioned you inserted an admin - what's the password?

        console.log(`Testing login with email: ${email}`);
        console.log(`Password: ${password}\n`);

        try {
            const admin = await Admin.findByCredentials(email, password);
            console.log("✓ Login successful!\n");
            console.log("Admin details:");
            console.log(`  Email: ${admin.email}`);
            console.log(`  Name: ${admin.firstname} ${admin.lastname}`);
            console.log(`  Role: ${admin.role}`);
            
            // Generate token
            const token = await admin.generateAuthToken();
            console.log(`\n✓ Auth Token generated: ${token.substring(0, 50)}...`);
        } catch (loginError) {
            console.log("✗ Login failed:", loginError.message);
            console.log("\nPossible issues:");
            console.log("1. Wrong password");
            console.log("2. Admin email doesn't match");
            console.log("\nTry these credentials:");
            console.log("  Email: admin@gmail.com");
            console.log("  Password: (the password you set when creating the admin)");
        }

        await mongoose.connection.close();
        console.log("\nConnection closed.");

    } catch (error) {
        console.error("✗ Connection Error:", error.message);
        process.exit(1);
    }
}

testLogin();
