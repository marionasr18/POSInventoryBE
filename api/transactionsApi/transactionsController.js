const transactionService = require("./transactionsService");

async function create(req, res) {
  try {
    const result = await transactionService.create(req.body);
    res.status(201).json(result);
  } catch (err) {
    if (err.statusCode === 400) {
      return res.status(400).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({
      error: "Failed to create transaction",
      message: err.message,
    });
  }
}

async function list(req, res) {
  try {
    const rows = await transactionService.findAll();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to load transactions",
      message: err.message,
    });
  }
}

module.exports = { create, list };