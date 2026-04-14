const { getPool } = require("../../db");

async function ping() {
  const pool = getPool();
  await pool.query("SELECT 1 AS ok");
}

module.exports = { ping };
