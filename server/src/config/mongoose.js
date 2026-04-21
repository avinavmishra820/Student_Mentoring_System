const mongoose = require("mongoose");
const dotenv = require("dotenv");

// dotenv config (override to prefer local .env over machine-wide env vars)
dotenv.config({ override: true });

// Function to connect to MongoDB
async function connectDB() {
    // Prefer a persistent DB connection string from the environment.
    // Fallback to local MongoDB (persistent) if nothing is set.
    let mongoUri =
        process.env.MONGO_DB_URI ||
        process.env.MONGODB_URL ||
        process.env.MONGODB_URI ||
        "";

    const explicitMemoryByUri = mongoUri === "memory" || mongoUri.startsWith("memory://");
    const explicitMemoryByFlag = process.env.USE_IN_MEMORY_DB === "true";
    // If a real Mongo URI is provided, it wins over any machine-wide USE_IN_MEMORY_DB flag.
    const isMemoryRequested = explicitMemoryByUri || (explicitMemoryByFlag && !mongoUri);
    
    // Only use mongodb-memory-server when explicitly requested.
    if (isMemoryRequested) {
        try {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            mongoUri = mongoServer.getUri();
            console.log('[Dev] Started in-memory MongoDB server');
        } catch (error) {
            console.warn('[Dev] Failed to start in-memory MongoDB:', error.message);
            console.log('[Dev] Attempting to connect to local MongoDB...');
        }
    }
    
    try {
        const fallbackUri = "mongodb://127.0.0.1:27017/student-mentoring-system";
        const resolvedUri = mongoUri || fallbackUri;

        await mongoose.connect(resolvedUri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            useCreateIndex: true,
            useFindAndModify: false,
        });
        console.log("✓ Connected to Database:", resolvedUri);

        // When using the in-memory DB (common on Windows without Docker),
        // seed a default admin so the frontend can log in.
        if (isMemoryRequested) {
            try {
                const bcrypt = require("bcryptjs");
                const Admin = require("../models/Admin");
                const existing = await Admin.findOne({ email: "admin@gmail.com" }).lean();
                if (!existing) {
                    const password = await bcrypt.hash("admin1234", 8);
                    await Admin.create({
                        email: "admin@gmail.com",
                        password,
                        firstname: "Admin",
                        middlename: "",
                        lastname: "",
                        isEmailVerified: false,
                    });
                    console.log("[Dev] Seeded default admin: admin@gmail.com / admin1234");
                }
            } catch (e) {
                console.warn("[Dev] Failed to seed default admin:", e.message);
            }
        }
    } catch (error) {
        console.error("✗ Failed to connect to Database:", error.message);
        console.error("Make sure MongoDB is running or check your connection string in .env");
        process.exit(1);
    }
}

// Connect to database
connectDB();
