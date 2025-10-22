const { Worker } = require("bullmq");
const Redis = require("ioredis");
const fetch = require("node-fetch");
const crypto = require("crypto");
const db = require("../db");
const cfg = require("../config");
const connection = new Redis(cfg.redisUrl);

function sign(secret, timestamp, body) {
  return crypto
    .createHmac("sha256", secret)
    .update(timestamp + "\n" + body)
    .digest("hex");
}

const worker = new Worker(
  "webhook-deliveries",
  async (job) => {
    const { subId, eventType, eventId, payload } = job.data;
    const sub = (
      await db.query(
        "SELECT callback_url, secret FROM webhook_subscriptions WHERE sub_id = $1",
        [subId]
      )
    ).rows[0];
    if (!sub) throw new Error("sub_not_found");
    const body = JSON.stringify({
      event_type: eventType,
      event_id: eventId,
      data: payload,
    });
    const timestamp = new Date().toISOString();
    const sig = sign(sub.secret, timestamp, body);
    const res = await fetch(sub.callback_url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CB-Timestamp": timestamp,
        "X-CB-Signature": `sha256=${sig}`,
        "X-CB-Event-ID": eventId,
      },
      body,
    });
    await db.query(
      "INSERT INTO webhook_deliveries (sub_id, event_type, event_id, payload, status, attempts, last_attempt_at) VALUES ($1,$2,$3,$4,$5,1,now())",
      [subId, eventType, eventId, payload, res.ok ? "delivered" : "failed"]
    );
    if (!res.ok) throw new Error("delivery_failed");
    return true;
  },
  { connection, concurrency: cfg.webhook.concurrency }
);

worker.on("failed", (job, err) =>
  console.error("job failed", job.id, err.message)
);
console.log("webhook worker started");
