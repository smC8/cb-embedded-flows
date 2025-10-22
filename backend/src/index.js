const express = require("express");
const bodyParser = require("body-parser");
const cfg = require("./config");
const intents = require("./routes/intents");
const sessions = require("./routes/sessions");
const assets = require("./routes/assets");

const app = express();
app.use(bodyParser.json());

app.use("/api/intents", intents);
app.use("/api/session", sessions);
app.use("/api/assets", assets);

app.get("/", (req, res) => res.json({ ok: true, api_base: cfg.api.baseUrl }));

app.listen(cfg.api.port, cfg.api.host, () =>
  console.log(`API listening on ${cfg.api.port}`)
);
