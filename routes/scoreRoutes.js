const express = require("express");
const router = express.Router();
const scoreController = require("../controllers/scoreController");
const authenticateToken = require("../middleware/auth");

router.post("/", authenticateToken, scoreController.saveScore);
router.get("/", authenticateToken, scoreController.getScores);

module.exports = router;
