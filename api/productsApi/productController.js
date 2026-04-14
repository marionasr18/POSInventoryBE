const productService = require("./productService");

async function list(req, res) {
  try {
    const rows = await productService.findAll();
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to load products",
      message: err.message,
    });
  }
}

async function create(req, res) {
  try {
    const result = await productService.create(req.body);
    res.status(201).json(result);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "SKU already exists",
        message: err.message,
      });
    }
    if (err.statusCode === 400) {
      return res.status(400).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({
      error: "Failed to create product",
      message: err.message,
    });
  }
}

async function update(req, res) {
  try {
    await productService.update(req.params.id, req.body);
    res.json({ ok: true });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "SKU already exists",
        message: err.message,
      });
    }
    if (err.statusCode === 400) {
      return res.status(400).json({ error: err.message });
    }
    if (err.statusCode === 404) {
      return res.status(404).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({
      error: "Failed to update product",
      message: err.message,
    });
  }
}

async function remove(req, res) {
  try {
    await productService.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    if (err.statusCode === 400) {
      return res.status(400).json({ error: err.message });
    }
    if (err.statusCode === 404) {
      return res.status(404).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({
      error: "Failed to delete product",
      message: err.message,
    });
  }
}

module.exports = { list, create, update, remove };
