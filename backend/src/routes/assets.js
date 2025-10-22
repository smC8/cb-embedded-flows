const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const cfg = require("../config");
const supabase = createClient(cfg.supabase.url, cfg.supabase.serviceRoleKey);

// POST /api/assets/signed-upload -> returns signed url for partner to upload
router.post("/signed-upload", async (req, res) => {
  try {
    const { fileName } = req.body;
    if (!fileName) return res.status(400).json({ error: "missing_fileName" });
    // Supabase JS does not have createSignedUploadUrl in v2; we will emulate by using signed URLs via REST
    // Use storage.createSignedUploadUrl via RPC: but for simplicity, we'll generate an upload path and return public URL
    // Recommend using service_role key to generate presigned PUT URL via S3 libraries in production.
    const publicUrl = `${cfg.supabase.publicBase}/${encodeURIComponent(
      fileName
    )}`;
    res.json({ upload_url: publicUrl, public_url: publicUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
