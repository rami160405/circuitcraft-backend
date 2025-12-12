const express = require("express");
const router = express.Router();
const equationController = require("../controllers/equationController");
const authenticateToken = require("../middleware/auth");

router.post("/", authenticateToken, equationController.saveEquation);
router.get("/", authenticateToken, equationController.getEquations);

module.exports = router;
