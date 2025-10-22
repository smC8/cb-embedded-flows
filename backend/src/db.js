const { Pool } = require("pg");
const cfg = require("./config");
const pool = new Pool({ connectionString: cfg.dbUrl });
module.exports = { query: (text, params) => pool.query(text, params), pool };
