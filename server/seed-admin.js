const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const path = require("path");

// Load environment variables
dotenv.config({ path: path.join(__dirname, ".env") });

const Admin = require("./src/models/Admin");

// Default admin credentials
const DEFAULT_ADMIN = {
    email: "admin@mentoringsystem.com",
    password: "Admin@123456",
    firstname: "Admin",
    lastname: "User",
};

async function seedAdmin() {
    try {
        let mongoUri = process.env.MONGO_DB_URI;

        // If using in-memory, start mongodb-memory-server
        if (mongoUri.startsWith('memory://')) {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            mongoUri = mongoServer.getUri();
            console.log('[Dev] Started in-memory MongoDB server\n');
        }

        // Connect to MongoDB
        await mongoose.connect(mongoUri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log("✓ Connected to Database");

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ email: DEFAULT_ADMIN.email });

        if (existingAdmin) {
            console.log("✓ Admin account already exists!");
            console.log(`\n📧 Email: ${existingAdmin.email}`);
            console.log("🔑 Password: (use your existing password)");
            await mongoose.connection.close();
            return;
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN.password, 8);

        // Create new admin
        const admin = new Admin({
            email: DEFAULT_ADMIN.email,
            password: hashedPassword,
            firstname: DEFAULT_ADMIN.firstname,
            lastname: DEFAULT_ADMIN.lastname,
            isEmailVerified: true,
        });

        await admin.save();

        console.log("✓ Admin account created successfully!\n");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("📧 Email:    ", DEFAULT_ADMIN.email);
        console.log("🔑 Password: ", DEFAULT_ADMIN.password);
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        console.log("👉 Use these credentials to sign in at: http://localhost:3000\n");

        await mongoose.connection.close();
    } catch (error) {
        console.error("✗ Error seeding admin:", error.message);
        process.exit(1);
    }
}

seedAdmin();
