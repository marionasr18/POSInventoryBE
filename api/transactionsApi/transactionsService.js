const { getPool } = require("../../db");

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

//
// ✅ CREATE TRANSACTION (SALE - OUT)
//
async function create(body) {
  const pool = getPool();
  const conn = await pool.getConnection();

  try {
    const { pth_reference, pth_customer_name,pth_TotalPrice, details } = body;

    if (!details || !Array.isArray(details) || details.length === 0) {
      throw httpError(400, "Transaction details are required");
    }

    await conn.beginTransaction();

    // 🔹 1. Insert Header
    const [headerResult] = await conn.query(
      `INSERT INTO tbl_PaytransactionHeader (
        pth_type,
        pth_reference,
        pth_customer_name,
        pth_TotalPrice
      ) VALUES ('OUT', ?, ?,?)`,
      [pth_reference || null, pth_customer_name || null,pth_TotalPrice|| 0]
    );

    const pth_id = headerResult.insertId;

    // 🔹 2. Insert Details + Update Stock
    for (const item of details) {
      const { ptd_prd_id, ptd_quantity, ptd_price } = item;

      const prdId = Number(ptd_prd_id);
      const qty = Number(ptd_quantity);
      const price = Number(ptd_price);
      if (
        !Number.isInteger(prdId) ||
        prdId <= 0 ||
        !Number.isFinite(qty) ||
        qty <= 0 ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        throw httpError(400, "Invalid transaction detail (prd_id, quantity, price)");
      }

      // 🔸 Check stock (locked row for this transaction)
      const [productRows] = await conn.query(
        "SELECT prd_stock, prd_is_active FROM tbl_products WHERE prd_id = ? FOR UPDATE",
        [prdId]
      );

      if (productRows.length === 0) {
        throw httpError(400, `Product ${prdId} not found`);
      }

      const row = productRows[0];
      if (row.prd_is_active === 0 || row.prd_is_active === false) {
        throw httpError(400, `Product ${prdId} is not active`);
      }

      const currentStock = Number(row.prd_stock);

      if (currentStock < qty) {
        throw httpError(400, `Not enough stock for product ${prdId}`);
      }

      // 🔸 Insert detail
      await conn.query(
        `INSERT INTO tbl_PaytransactionDetails (
          ptd_pth_id,
          ptd_prd_id,
          ptd_quantity,
          ptd_price
        ) VALUES (?, ?, ?, ?)`,
        [pth_id, prdId, qty, price]
      );

      // 🔸 Update stock
      await conn.query(
        `UPDATE tbl_products
         SET prd_stock = prd_stock - ?
         WHERE prd_id = ?`,
        [qty, prdId]
      );
    }

    await conn.commit();

    return { pth_id };

  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

//
// ✅ GET ALL TRANSACTIONS (WITH DETAILS)
//
async function findAll() {
  const pool = getPool();

  // 🔹 Join header + details + product name
  const [rows] = await pool.query(`
    SELECT 
      h.pth_id,
      h.pth_type,
      h.pth_reference,
      h.pth_customer_name,
      h.pth_created_at,

      d.ptd_id,
      d.ptd_prd_id,
      p.prd_name,
      d.ptd_quantity,
      d.ptd_price,
      (d.ptd_quantity * d.ptd_price) AS ptd_total

    FROM tbl_PaytransactionHeader h
    JOIN tbl_PaytransactionDetails d ON h.pth_id = d.ptd_pth_id
    JOIN tbl_products p ON d.ptd_prd_id = p.prd_id

    ORDER BY h.pth_id DESC, d.ptd_id ASC
  `);

  // 🔥 Group by transaction (important)
  const map = {};

  for (const row of rows) {
    if (!map[row.pth_id]) {
      map[row.pth_id] = {
        pth_id: row.pth_id,
        pth_type: row.pth_type,
        pth_reference: row.pth_reference,
        pth_customer_name: row.pth_customer_name,
        pth_created_at: row.pth_created_at,
        details: []
      };
    }

    map[row.pth_id].details.push({
      ptd_id: row.ptd_id,
      ptd_prd_id: row.ptd_prd_id,
      prd_name: row.prd_name,
      ptd_quantity: row.ptd_quantity,
      ptd_price: row.ptd_price,
      ptd_total: row.ptd_total
    });
  }

  return Object.values(map);
}

module.exports = {
  create,
  findAll
};