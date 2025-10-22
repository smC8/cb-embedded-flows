const express = require("express");
const router = express.Router();
const sessionService = require("../services/sessionService");
const brandingService = require("../services/brandingService");
const db = require("../db");

// GET /api/session/:token -> redeem token (token is JWT query param in SPA)
router.get("/:token", async (req, res) => {
  const token = req.params.token;
  const s = await sessionService.redeem(token);
  if (!s) return res.status(404).json({ error: "invalid_session" });
  const brand = await brandingService.getBrandForPartner(s.partnerId);
  const intent = (
    await db.query(
      "SELECT intent_id, status, payload FROM intents WHERE intent_id = $1",
      [s.intentId]
    )
  ).rows[0];
  res.json({ session: s, brand: brand || {}, intent });
});

module.exports = router;
