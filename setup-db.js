// setup-db.js
const mysql = require("mysql2/promise");
require("dotenv").config();

async function main() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.MYSQLHOST || "localhost",
      port: parseInt(process.env.MYSQLPORT) || 3306,
      user: process.env.MYSQLUSER || "root",
      password: process.env.MYSQLPASSWORD || "",
      database: process.env.MYSQLDATABASE || null, // Will create if not exists
      multipleStatements: true,
    });

    console.log("✅ Connected to MySQL");

    // 1) Create database (only if not using Railway's pre-created database)
    const dbName = process.env.MYSQLDATABASE || "circuitcraft";
    if (!process.env.MYSQLDATABASE) {
      await connection.query(`
        CREATE DATABASE IF NOT EXISTS ${dbName}
        CHARACTER SET utf8mb4
        COLLATE utf8mb4_unicode_ci;
      `);
      console.log(`✅ Database '${dbName}' ensured`);
    }

    // 2) Use it
    await connection.query(`USE ${dbName};`);
    console.log(`✅ Using database '${dbName}'`);

    // 3) Create tables
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ users table ready");

    await connection.query(`
      CREATE TABLE IF NOT EXISTS equations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        expression VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    console.log("✅ equations table ready");

    await connection.query(`
      CREATE TABLE IF NOT EXISTS game_scores (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        correct INT NOT NULL DEFAULT 0,
        wrong INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    console.log("✅ game_scores table ready");

    await connection.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      );
    `);
    console.log("✅ messages table ready");

    await connection.end();
    console.log("🎉 All done! Database + tables created.");
  } catch (err) {
    console.error("❌ Error while setting up DB:");
    console.error(err);
  }
}

main();
