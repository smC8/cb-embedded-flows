const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const cfg = require("../config");
const db = require("../db");
const Redis = require("ioredis");
const redis = new Redis(cfg.redisUrl);

async function createIntentAndSession({
  partnerId,
  flowKey,
  payload,
  createdBy,
}) {
  // find flow_id
  const f = await db.query("SELECT flow_id FROM flows WHERE key = $1 LIMIT 1", [
    flowKey,
  ]);
  if (f.rowCount === 0) throw new Error("invalid_flow");
  const flowId = f.rows[0].flow_id;
  const intentRes = await db.query(
    "INSERT INTO intents (partner_id, flow_id, payload, created_by) VALUES ($1,$2,$3,$4) RETURNING intent_id",
    [partnerId, flowId, payload || {}, createdBy || "system"]
  );
  const intentId = intentRes.rows[0].intent_id;
  const sessionId = uuidv4();
  const token = jwt.sign(
    { sessionId, partnerId, intentId },
    cfg.sessionJwtSecret,
    { expiresIn: `${cfg.sessionTtlSeconds}s` }
  );
  await redis.set(
    `session:${sessionId}`,
    JSON.stringify({ partnerId, intentId, flowKey }),
    "EX",
    cfg.sessionTtlSeconds
  );
  return { intentId, sessionId, token };
}

async function redeem(token) {
  try {
    const decoded = jwt.verify(token, cfg.sessionJwtSecret);
    const sessionId = decoded.sessionId;
    const data = await redis.get(`session:${sessionId}`);
    if (!data) return null;
    const obj = JSON.parse(data);
    return { sessionId, ...obj };
  } catch (err) {
    return null;
  }
}

module.exports = { createIntentAndSession, redeem };
