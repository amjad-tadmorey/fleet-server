import express from "express";
import Token from "../models/Tokens.model"

const router = express.Router();

/**
 * POST /api/tokens
 * body: { token: string, userId?: string }
 * saves or upserts the token
 */
router.post("/", async (req, res) => {
    try {
        const { token, userId } = req.body;
        if (!token) return res.status(400).json({ error: "token required" });

        const doc = await Token.findOneAndUpdate(
            { token },
            { token, userId: userId || null },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        return res.json({ success: true, token: doc });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "server error" });
    }
});

/**
 * DELETE /api/tokens/:token
 * remove token (client logout or invalid)
 */
router.delete("/:token", async (req, res) => {
    try {
        const { token } = req.params;
        await Token.deleteOne({ token });
        return res.json({ success: true });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "server error" });
    }
});

/**
 * GET /api/tokens?userId=...
 * list tokens (for debugging or admin)
 */
router.get("/", async (req, res) => {
    try {
        const { userId } = req.query;
        const filter: any = {};
        if (userId) filter.userId = userId;
        const tokens = await Token.find(filter).select("token userId createdAt");
        return res.json({ tokens });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "server error" });
    }
});

export default router;
