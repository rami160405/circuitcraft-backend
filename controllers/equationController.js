const pool = require("../models/db");

exports.saveEquation = async (req, res) => {
    const user_id = req.user.id;
    const { expression } = req.body;

    if (!expression || expression.trim() === "") {
        return res.status(400).json({ message: "Expression is required" });
    }

    try {
        const [result] = await pool.query(
            "INSERT INTO equations (user_id, expression) VALUES (?, ?)",
            [user_id, expression]
        );

        res.status(201).json({
            id: result.insertId,
            expression,
            message: "Equation saved successfully!"
        });
    } catch (err) {
        console.error("Save equation error:", err);
        res.status(500).json({ message: "Server error saving equation" });
    }
};

exports.getEquations = async (req, res) => {
    const user_id = req.user.id;

    try {
        const [rows] = await pool.query(
            "SELECT * FROM equations WHERE user_id = ? ORDER BY created_at DESC",
            [user_id]
        );

        res.json(rows);
    } catch (err) {
        console.error("Get equations error:", err);
        res.status(500).json({ message: "Server error loading equations" });
    }
};
