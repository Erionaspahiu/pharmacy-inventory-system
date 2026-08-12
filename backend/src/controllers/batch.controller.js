const pool = require("../config/db");

async function getAllBatches(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT pb.*, p.name AS product_name, s.name AS supplier_name 
       FROM product_batches pb 
       JOIN products p ON pb.product_id = p.id 
       JOIN suppliers s ON pb.supplier_id = s.id 
       ORDER BY pb.expiry_date ASC`,
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Gabim gjatë marrjes së loteve." });
  }
}

async function createBatch(req, res) {
  const {
    productId,
    supplierId,
    batchNumber,
    expiryDate,
    quantity,
    receivedDate,
  } = req.body;

  if (!productId || !supplierId || !batchNumber || !expiryDate || !quantity) {
    return res
      .status(400)
      .json({
        error:
          "Fushat e detyrueshme: productId, supplierId, batchNumber, expiryDate, quantity.",
      });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [batchResult] = await connection.query(
      `INSERT INTO product_batches (product_id, supplier_id, batch_number, expiry_date, quantity, received_date) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        productId,
        supplierId,
        batchNumber,
        expiryDate,
        quantity,
        receivedDate || new Date().toISOString().slice(0, 10),
      ],
    );

    const batchId = batchResult.insertId;

    await connection.query(
      `INSERT INTO stock_movements (product_id, batch_id, type, quantity, reference_note, created_by) 
       VALUES (?, ?, 'IN', ?, 'Hyrje stoku nga furnitor', ?)`,
      [productId, batchId, quantity, req.user.userId],
    );

    await connection.commit();
    res
      .status(201)
      .json({
        id: batchId,
        message: "Loti u regjistrua dhe stoku u përditësua.",
      });
  } catch (error) {
    await connection.rollback();
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res
        .status(400)
        .json({ error: "Produkti ose furnitori i specifikuar nuk ekziston." });
    }
    res.status(500).json({ error: "Gabim gjatë regjistrimit të lotit." });
  } finally {
    connection.release();
  }
}

module.exports = { getAllBatches, createBatch };
