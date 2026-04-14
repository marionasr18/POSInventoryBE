const { getPool } = require("../../db");
const { toInt, toDecimal, boolActive } = require("../../utils/parse");

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function normalizeProductBody(body, { defaultActiveIfMissing }) {
  const b = body || {};
  const prd_name = (b.prd_name || "").trim();
  const prd_sku = (b.prd_sku || "").trim();
  if (!prd_name || !prd_sku) {
    throw httpError(400, "prd_name and prd_sku are required");
  }
  const prd_stock = toInt(b.prd_stock, 0);
  const prd_min_stock = toInt(b.prd_min_stock, 10);
  const prd_cost_price = toDecimal(b.prd_cost_price);
  const prd_selling_price = toDecimal(b.prd_selling_price);
  if (prd_cost_price === null || prd_selling_price === null) {
    throw httpError(400, "prd_cost_price and prd_selling_price are required");
  }
  const prd_is_active = defaultActiveIfMissing
    ? b.prd_is_active !== undefined
      ? boolActive(b.prd_is_active)
      : true
    : boolActive(b.prd_is_active);

  return {
    prd_name,
    prd_sku,
    prd_barcode: (b.prd_barcode || "").trim() || null,
    prd_brand: (b.prd_brand || "").trim() || null,
    prd_category_id: toInt(b.prd_category_id, null),
    prd_supplier_id: toInt(b.prd_supplier_id, null),
    prd_unit: (b.prd_unit || "pcs").trim() || "pcs",
    prd_stock: prd_stock ?? 0,
    prd_min_stock: prd_min_stock ?? 10,
    prd_cost_price,
    prd_selling_price,
    prd_description: (b.prd_description || "").trim() || null,
    prd_is_active,
  };
}

async function findAll() {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT * FROM tbl_products ORDER BY prd_name ASC"
  );
  return rows;
}

async function create(body) {
  const row = normalizeProductBody(body, { defaultActiveIfMissing: true });
  const pool = getPool();
  const [result] = await pool.query(
    `INSERT INTO tbl_products (
      prd_name, prd_sku, prd_barcode, prd_brand, prd_category_id, prd_supplier_id,
      prd_unit, prd_stock, prd_min_stock, prd_cost_price, prd_selling_price,
      prd_description, prd_is_active
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      row.prd_name,
      row.prd_sku,
      row.prd_barcode,
      row.prd_brand,
      row.prd_category_id,
      row.prd_supplier_id,
      row.prd_unit,
      row.prd_stock,
      row.prd_min_stock,
      row.prd_cost_price,
      row.prd_selling_price,
      row.prd_description,
      row.prd_is_active,
    ]
  );
  return { prd_id: result.insertId };
}

async function update(id, body) {
  const numericId = toInt(id, null);
  if (numericId === null) {
    throw httpError(400, "Invalid product id");
  }
  const row = normalizeProductBody(body, { defaultActiveIfMissing: false });
  const pool = getPool();
  const [result] = await pool.query(
    `UPDATE tbl_products SET
      prd_name = ?, prd_sku = ?, prd_barcode = ?, prd_brand = ?, prd_category_id = ?, prd_supplier_id = ?,
      prd_unit = ?, prd_stock = ?, prd_min_stock = ?, prd_cost_price = ?, prd_selling_price = ?,
      prd_description = ?, prd_is_active = ?
    WHERE prd_id = ?`,
    [
      row.prd_name,
      row.prd_sku,
      row.prd_barcode,
      row.prd_brand,
      row.prd_category_id,
      row.prd_supplier_id,
      row.prd_unit,
      row.prd_stock,
      row.prd_min_stock,
      row.prd_cost_price,
      row.prd_selling_price,
      row.prd_description,
      row.prd_is_active,
      numericId,
    ]
  );
  // MySQL reports affectedRows === 0 when the row exists but no column values actually changed.
  if (result.affectedRows === 0) {
    const [exists] = await pool.query(
      "SELECT prd_id FROM tbl_products WHERE prd_id = ? LIMIT 1",
      [numericId]
    );
    if (exists.length === 0) {
      throw httpError(404, "Product not found");
    }
  }
  return { ok: true };
}

async function remove(id) {
  const numericId = toInt(id, null);
  if (numericId === null) {
    throw httpError(400, "Invalid product id");
  }
  const pool = getPool();
  const [result] = await pool.query("DELETE FROM tbl_products WHERE prd_id = ?", [
    numericId,
  ]);
  if (result.affectedRows === 0) {
    throw httpError(404, "Product not found");
  }
  return { ok: true };
}

module.exports = {
  findAll,
  create,
  update,
  remove,
};
