const pool = require("../config/db");

async function getAllSales(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT s.id, s.total_amount, s.created_at, u.full_name AS seller_name 
       FROM sales s 
       JOIN users u ON s.user_id = u.id 
       ORDER BY s.created_at DESC`,
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Gabim gjatë marrjes së shitjeve." });
  }
}

async function getSaleById(req, res) {
  const { id } = req.params;
  try {
    const [saleRows] = await pool.query(
      `SELECT s.id, s.total_amount, s.created_at, u.full_name AS seller_name 
       FROM sales s JOIN users u ON s.user_id = u.id 
       WHERE s.id = ?`,
      [id],
    );
    if (saleRows.length === 0) {
      return res.status(404).json({ error: "Shitja nuk u gjet." });
    }
    const [itemRows] = await pool.query(
      `SELECT si.*, p.name AS product_name, pb.batch_number, pb.expiry_date 
       FROM sale_items si 
       JOIN products p ON si.product_id = p.id 
       JOIN product_batches pb ON si.batch_id = pb.id 
       WHERE si.sale_id = ?`,
      [id],
    );
    res.json({ ...saleRows[0], items: itemRows });
  } catch (error) {
    res.status(500).json({ error: "Gabim gjatë marrjes së shitjes." });
  }
}

async function createSale(req, res) {
  const { items } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res
      .status(400)
      .json({ error: "Shitja duhet të ketë të paktën një artikull." });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const saleItemsToInsert = [];

    for (const item of items) {
      const { productId, quantity } = item;
      if (!productId || !quantity || quantity <= 0) {
        throw new Error("INVALID_ITEM");
      }

      const [productRows] = await connection.query(
        "SELECT selling_price FROM products WHERE id = ? AND is_active = TRUE",
        [productId],
      );
      if (productRows.length === 0) {
        throw new Error(`PRODUCT_NOT_FOUND:${productId}`);
      }
      const sellingPrice = productRows[0].selling_price;

      const [batches] = await connection.query(
        `SELECT id, quantity FROM product_batches 
         WHERE product_id = ? AND quantity > 0 
         ORDER BY expiry_date ASC 
         FOR UPDATE`,
        [productId],
      );

      let remaining = quantity;
      for (const batch of batches) {
        if (remaining <= 0) break;
        const deductQty = Math.min(remaining, batch.quantity);
        saleItemsToInsert.push({
          productId,
          batchId: batch.id,
          quantity: deductQty,
          unitPrice: sellingPrice,
        });
        remaining -= deductQty;
      }

      if (remaining > 0) {
        throw new Error(`INSUFFICIENT_STOCK:${productId}`);
      }
    }

    const totalAmount = saleItemsToInsert.reduce(
      (sum, si) => sum + si.quantity * si.unitPrice,
      0,
    );

    const [saleResult] = await connection.query(
      "INSERT INTO sales (user_id, total_amount) VALUES (?, ?)",
      [req.user.userId, totalAmount],
    );
    const saleId = saleResult.insertId;

    for (const si of saleItemsToInsert) {
      const subtotal = si.quantity * si.unitPrice;

      await connection.query(
        "INSERT INTO sale_items (sale_id, product_id, batch_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?, ?)",
        [saleId, si.productId, si.batchId, si.quantity, si.unitPrice, subtotal],
      );

      await connection.query(
        "UPDATE product_batches SET quantity = quantity - ? WHERE id = ?",
        [si.quantity, si.batchId],
      );

      await connection.query(
        `INSERT INTO stock_movements (product_id, batch_id, type, quantity, reference_note, created_by) 
         VALUES (?, ?, 'OUT', ?, ?, ?)`,
        [
          si.productId,
          si.batchId,
          si.quantity,
          `Shitje #${saleId}`,
          req.user.userId,
        ],
      );
    }

    await connection.commit();
    res
      .status(201)
      .json({ saleId, totalAmount, message: "Shitja u regjistrua me sukses." });
  } catch (error) {
    await connection.rollback();
    const msg = error.message || "";
    if (msg.startsWith("INSUFFICIENT_STOCK")) {
      return res
        .status(400)
        .json({
          error: `Stok i pamjaftueshëm për produktin ID ${msg.split(":")[1]}.`,
        });
    }
    if (msg.startsWith("PRODUCT_NOT_FOUND")) {
      return res
        .status(404)
        .json({
          error: `Produkti ID ${msg.split(":")[1]} nuk u gjet ose është joaktiv.`,
        });
    }
    if (msg === "INVALID_ITEM") {
      return res
        .status(400)
        .json({
          error: "Çdo artikull duhet të ketë productId dhe quantity pozitive.",
        });
    }
    console.error("Gabim gjatë shitjes:", error.message);
    res.status(500).json({ error: "Gabim gjatë regjistrimit të shitjes." });
  } finally {
    connection.release();
  }
}

module.exports = { getAllSales, getSaleById, createSale };
