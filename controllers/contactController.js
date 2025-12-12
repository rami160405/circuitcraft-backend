const pool = require("../models/db");

exports.saveMessage = async (req, res) => {
  const user_id = req.user?.id || null;  // if logged-in, use their id
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: "Name, email, and message are required" });
  }

  try {
    await pool.query(
      "INSERT INTO messages (user_id, name, email, message) VALUES (?, ?, ?, ?)",
      [user_id, name, email, message]
    );

    res.json({ message: "Message received! We will get back to you soon." });
  } catch (err) {
    console.error("Save contact message error:", err);
    res.status(500).json({ message: "Server error saving contact message" });
  }
};
