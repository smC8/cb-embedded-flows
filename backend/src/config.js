require("dotenv").config();
module.exports = {
  dbUrl: process.env.DATABASE_URL,
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  sessionJwtSecret: process.env.SESSION_JWT_SECRET || "dev_secret",
  sessionTtlSeconds: parseInt(process.env.SESSION_TTL_SECONDS || "60000", 10),
  supabase: {
    url: process.env.SUPABASE_URL,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    bucket: process.env.SUPABASE_BUCKET,
    publicBase: process.env.SUPABASE_PUBLIC_BASE,
  },
  api: {
    port: parseInt(process.env.API_PORT || "4000", 10),
    baseUrl: process.env.API_BASE_URL || "http://localhost:4000",
  },
  webhook: {
    maxAttempts: parseInt(process.env.WEBHOOK_MAX_ATTEMPTS || "6", 10),
    concurrency: parseInt(process.env.WEBHOOK_WORKER_CONCURRENCY || "4", 10),
  },
};
