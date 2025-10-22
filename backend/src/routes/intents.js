const express = require("express");
const router = express.Router();
const sessionService = require("../services/sessionService");
const cfg = require("../config");

// POST /api/intents -> create intent + session
router.post("/", async (req, res) => {
  try {
    // NOTE: production should authenticate partner via mTLS or JWT
    const partnerId = req.headers["x-partner-id"];
    if (!partnerId) return res.status(401).json({ error: "missing_partner" });
    const { type, customerId, payload } = req.body;
    const { intentId, sessionId, token } =
      await sessionService.createIntentAndSession({
        partnerId,
        flowKey: type,
        payload,
        createdBy: customerId,
      });
    const redirectUrl = `${
      cfg.supabase.publicBase
    }/index.html?sessionToken=${encodeURIComponent(token)}`; // SPA hosted on Supabase
    res.status(201).json({
      intent_id: intentId,
      session_id: sessionId,
      redirect_url: redirectUrl,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/intents/:id/complete -> mark complete and enqueue webhook
router.post("/:id/complete", async (req, res) => {
  try {
    const id = req.params.id;
    await require("../db").query(
      "UPDATE intents SET status = $1 WHERE intent_id = $2",
      ["completed", id]
    );
    // find partner subscriptions
    const subs = (
      await require("../db").query(
        "SELECT sub_id FROM webhook_subscriptions WHERE partner_id = (SELECT partner_id FROM intents WHERE intent_id = $1) AND active = true",
        [id]
      )
    ).rows;
    for (const s of subs) {
      const eventId = require("uuid").v4();
      await require("../db").query(
        "INSERT INTO webhook_deliveries (sub_id, event_type, event_id, payload) VALUES ($1,$2,$3,$4)",
        [s.sub_id, "intent.completed", eventId, { intent_id: id }]
      );
      await require("../services/webhookService").enqueue(
        s.sub_id,
        "intent.completed",
        eventId,
        { intent_id: id }
      );
    }
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
