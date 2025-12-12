const pool = require("../models/db");

exports.saveScore = async (req, res) => {
    const user_id = req.user.id;
    const { correct, wrong } = req.body;

    if (correct === undefined || wrong === undefined) {
        return res.status(400).json({ message: "correct and wrong are required" });
    }

    try {
        await pool.query(
            "INSERT INTO game_scores (user_id, correct, wrong) VALUES (?, ?, ?)",
            [user_id, score.correct || 0, score.wrong || 0]
        );

        res.json({ message: "Score saved successfully!" });
    } catch (err) {
        console.error("Save score error:", err);
        res.status(500).json({ message: "Server error saving score" });
    }
};

exports.getScores = async (req, res) => {
    const user_id = req.user.id;

    try {
        const [rows] = await pool.query(
            "SELECT * FROM game_scores WHERE user_id = ? ORDER BY created_at DESC",
            [user_id]
        );

        res.json(rows);
    } catch (err) {
        console.error("Get scores error:", err);
        res.status(500).json({ message: "Server error loading scores" });
    }
};
