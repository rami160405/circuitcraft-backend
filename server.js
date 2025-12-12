const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
require("dotenv").config();

const userRoutes = require("./routes/userRoutes");
const equationRoutes = require("./routes/equationRoutes");
const scoreRoutes = require("./routes/scoreRoutes");
const contactRoutes = require("./routes/contactRoutes");


const app = express();

// CORS + JSON + disable caching for API responses
const corsOptions = {
  origin: process.env.FRONTEND_URL || process.env.CORS_ORIGIN || true, // Allow specific frontend URL or all origins
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());
app.disable("etag");
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// Ensure API routes always return JSON
app.use("/api", (req, res, next) => {
  // Set JSON content type for all API routes
  res.type("json");
  next();
});

// API ROUTES
app.use("/api/users", userRoutes);
app.use("/api/equations", equationRoutes);
app.use("/api/scores", scoreRoutes);
app.use("/api/contact", contactRoutes);
// ----- MySQL pool -----
const pool = mysql.createPool({
  host: process.env.MYSQLHOST || "localhost",
  port: parseInt(process.env.MYSQLPORT) || 3306,
  user: process.env.MYSQLUSER || "root",
  password: process.env.MYSQLPASSWORD || "",
  database: process.env.MYSQLDATABASE || "circuitcraft",
});

// small helper so we don't crash on DB errors
async function query(sql, params = []) {
  try {
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (err) {
    console.error("Query error:", err);
    throw err;
  }
}
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) return res.status(401).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];

  try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
      req.user = decoded; // id, email, name available
      next();
  } catch (err) {
      res.status(401).json({ message: "Invalid token" });
  }
}

// ----- AUTH MIDDLEWARE -----

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || "";

  // Expect: "Bearer token"
  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ message: "No or invalid Authorization header." });
  }

  const token = parts[1];

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || "dev-secret"
    );
    req.user = payload; // { id, name, email }
    next();
  } catch (err) {
    console.error("JWT error:", err.message);
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

// ===== AUTH ROUTES =====

// POST /api/signup  { name, email, password }
app.post("/api/signup", async (req, res) => {
  // Ensure JSON response
  res.type("json");
  console.log("Signup request received:", { name: req.body?.name, email: req.body?.email });
  
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required." });
    }

    // check if email already used
    const existing = await query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "Email is already registered." });
    }

    // hash password
    const hash = await bcrypt.hash(password, 10);

    // insert user
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, hash]
    );

    const insertResult = result[0]; // mysql2 returns [result, fields]
    const userId = insertResult.insertId;

    const user = { id: userId, name, email };

    // create token (simple JWT)
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email },
      process.env.JWT_SECRET || "dev-secret",
      { expiresIn: "2h" }
    );

    res.status(201).json({ user, token });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ 
      message: "Server error during signup.",
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});
// POST /api/login  { email, password }
app.post("/api/login", async (req, res) => {
  // Ensure JSON response
  res.type("json");
  console.log("Login request received:", { email: req.body?.email });
  
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // Test database connection first
    try {
      await pool.query("SELECT 1");
    } catch (dbErr) {
      console.error("Database connection error:", dbErr);
      return res.status(500).json({ 
        message: "Database connection failed.",
        error: process.env.NODE_ENV === 'development' ? dbErr.message : undefined
      });
    }

    const rows = await query("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const userRow = rows[0];

    // Check if password_hash exists
    if (!userRow.password_hash) {
      console.error("User row missing password_hash:", userRow);
      return res.status(500).json({ 
        message: "Database schema error.",
        error: process.env.NODE_ENV === 'development' ? "password_hash column not found" : undefined
      });
    }

    const ok = await bcrypt.compare(password, userRow.password_hash);
    if (!ok) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const user = { id: userRow.id, name: userRow.name, email: userRow.email };

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email },
      process.env.JWT_SECRET || "dev-secret",
      { expiresIn: "2h" }
    );

    res.json({ user, token });
  } catch (err) {
    console.error("Login error:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({ 
      message: "Server error during login.",
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});
// ===== EQUATIONS ROUTES (Builder page) =====
// Note: Equations routes are handled by routes/equationRoutes.js
// Note: Scores routes are handled by routes/scoreRoutes.js
// Note: Contact routes are handled by routes/contactRoutes.js

// ===== ROOT ROUTE =====
// Serve index.html for root path
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Serve static files (HTML, CSS, JS, images, etc.) - after all API routes
// Only serve static files for non-API routes
const staticMiddleware = express.static(path.join(__dirname, "../frontend"));
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next(); // Skip static serving for API routes
  }
  staticMiddleware(req, res, next);
});

// ===== ERROR HANDLER =====
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({ 
    message: err.message || "Internal server error",
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// ===== 404 HANDLER =====
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ===== START SERVER =====
const PORT = process.env.PORT || 5000; // Always default to 5000
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Access your application at: http://localhost:${PORT}`);
});
