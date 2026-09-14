const pool = require("../server/config/database");

async function testConnection() {
    try {
        const connection = await pool.getConnection();

        console.log("✅ Connected to MySQL successfully!");

        connection.release();
        process.exit();
    } catch (error) {
        console.error("❌ MySQL connection failed:");
        console.error(error.message);
        process.exit(1);
    }
}

testConnection();