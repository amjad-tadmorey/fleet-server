import express from "express";
import Token from "../models/Tokens.model";
import { sendPushMessages } from "../services/expoService";

const router = express.Router();

/**
 * POST /api/notifications/send
 * body:
 *  - tokens?: string[]         // direct tokens to send to
 *  - userId?: string           // or send to all tokens for a user
 *  - title: string
 *  - body: string
 *  - data?: any
 */
router.post("/send", async (req, res) => {
    try {
        const { tokens, userId, title, body, data } = req.body;
        if ((!tokens || tokens.length === 0) && !userId) {
            return res.status(400).json({ error: "Provide tokens or userId" });
        }

        let targetTokens: string[] = tokens || [];

        if (!targetTokens.length && userId) {
            const rows = await Token.find({ userId }).select("token");
            targetTokens = rows.map(r => r.token);
        }

        if (!targetTokens.length) return res.status(400).json({ error: "No tokens found" });

        const messages = targetTokens.map(t => ({
            to: t,
            sound: "default",
            title,
            body,
            data: data || {},
        }));

        const result = await sendPushMessages(messages);
        return res.json({ success: true, result });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "server error" });
    }
});

export default router;
