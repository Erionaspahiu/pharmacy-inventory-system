const pool = require('../config/db');

async function getAllProducts(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name 
       FROM products p 
       JOIN categories c ON p.category_id = c.id 
       WHERE p.is_active = TRUE 
       ORDER BY p.name`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Gabim gjatë marrjes së produkteve.' });
  }
}

async function getProductById(req, res) {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name 
       FROM products p 
       JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ?`,
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Produkti nuk u gjet.' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Gabim gjatë marrjes së produktit.' });
  }
}

async function createProduct(req, res) {
  const { name, categoryId, unit, purchasePrice, sellingPrice, barcode, minStockThreshold } = req.body;

  if (!name || !categoryId || !unit || purchasePrice == null || sellingPrice == null) {
    return res.status(400).json({ error: 'Fushat e detyrueshme: name, categoryId, unit, purchasePrice, sellingPrice.' });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO products (name, category_id, unit, purchase_price, selling_price, barcode, min_stock_threshold) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, categoryId, unit, purchasePrice, sellingPrice, barcode || null, minStockThreshold || 10]
    );
    res.status(201).json({ id: result.insertId, message: 'Produkti u krijua me sukses.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ky barkod ekziston tashmë te një produkt tjetër.' });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ error: 'Kategoria e specifikuar nuk ekziston.' });
    }
    res.status(500).json({ error: 'Gabim gjatë krijimit të produktit.' });
  }
}

async function updateProduct(req, res) {
  const { id } = req.params;
  const { name, categoryId, unit, purchasePrice, sellingPrice, barcode, minStockThreshold } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE products 
       SET name = ?, category_id = ?, unit = ?, purchase_price = ?, selling_price = ?, barcode = ?, min_stock_threshold = ? 
       WHERE id = ?`,
      [name, categoryId, unit, purchasePrice, sellingPrice, barcode || null, minStockThreshold, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produkti nuk u gjet.' });
    }
    res.json({ message: 'Produkti u përditësua me sukses.' });
  } catch (error) {
    res.status(500).json({ error: 'Gabim gjatë përditësimit të produktit.' });
  }
}

async function deleteProduct(req, res) {
  const { id } = req.params;
  try {
    const [result] = await pool.query('UPDATE products SET is_active = FALSE WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produkti nuk u gjet.' });
    }
    res.json({ message: 'Produkti u çaktivizua me sukses.' });
  } catch (error) {
    res.status(500).json({ error: 'Gabim gjatë çaktivizimit të produktit.' });
  }
}

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct };