const { Queue } = require("bullmq");
const Redis = require("ioredis");
const cfg = require("../config");
const connection = new Redis(cfg.redisUrl);
const queue = new Queue("webhook-deliveries", { connection });
async function enqueue(subId, eventType, eventId, payload) {
  await queue.add(
    "deliver",
    { subId, eventType, eventId, payload },
    { attempts: cfg.webhook.maxAttempts }
  );
}
module.exports = { enqueue };
