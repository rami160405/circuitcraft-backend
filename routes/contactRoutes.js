const express = require("express");
const router = express.Router();
const contactController = require("../controllers/contactController");
const authenticateToken = require("../middleware/auth");

// If you want ONLY logged-in users to send messages, keep authenticateToken
// If you want contact open to everyone, remove authenticateToken from the route below.

router.post("/", authenticateToken, contactController.saveMessage);

module.exports = router;
