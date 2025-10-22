const db = require("../db");
async function getBrandForPartner(partnerId) {
  const res = await db.query(
    "SELECT config FROM partner_brand_configs WHERE partner_id = $1 AND active = true ORDER BY version DESC LIMIT 1",
    [partnerId]
  );
  if (res.rowCount === 0) return null;
  return res.rows[0].config;
}
module.exports = { getBrandForPartner };
