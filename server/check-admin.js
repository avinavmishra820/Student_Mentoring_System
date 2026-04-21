const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const Admin = require("./src/models/Admin");

async function checkAdminAccount() {
    try {
        // Connect to the local MongoDB
        await mongoose.connect(process.env.MONGO_DB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log("✓ Connected to MongoDB\n");

        // Check for existing admins
        const admins = await Admin.find();
        console.log(`Found ${admins.length} admin(s) in database\n`);

        if (admins.length > 0) {
            admins.forEach((admin, index) => {
                console.log(`Admin ${index + 1}:`);
                console.log(`  Email: ${admin.email}`);
                console.log(`  First Name: ${admin.firstname}`);
                console.log(`  Last Name: ${admin.lastname}`);
                console.log(`  Email Verified: ${admin.isEmailVerified}`);
                console.log(`  Created: ${admin.createdAt}`);
                console.log("");
            });
        } else {
            console.log("⚠️  No admins found in database!\n");
        }

        await mongoose.connection.close();
        console.log("Connection closed.\n");

    } catch (error) {
        console.error("✗ Error:", error.message);
        console.error("\nFull Error:", error);
        process.exit(1);
    }
}

checkAdminAccount();
