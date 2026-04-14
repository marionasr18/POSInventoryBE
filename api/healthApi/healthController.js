const healthService = require("./healthService");

async function check(req, res) {
  try {
    await healthService.ping();
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(503).json({ ok: false, message: err.message });
  }
}

module.exports = { check };
