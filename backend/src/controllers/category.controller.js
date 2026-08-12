const pool = require('../config/db');

async function getAllCategories(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Gabim gjatë marrjes së kategorive.' });
  }
}

async function createCategory(req, res) {
  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Emri i kategorisë është i detyrueshëm.' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description || null]
    );
    res.status(201).json({ id: result.insertId, name, description });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Një kategori me këtë emër ekziston tashmë.' });
    }
    res.status(500).json({ error: 'Gabim gjatë krijimit të kategorisë.' });
  }
}

async function updateCategory(req, res) {
  const { id } = req.params;
  const { name, description } = req.body;
  try {
    const [result] = await pool.query(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [name, description || null, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Kategoria nuk u gjet.' });
    }
    res.json({ message: 'Kategoria u përditësua me sukses.' });
  } catch (error) {
    res.status(500).json({ error: 'Gabim gjatë përditësimit të kategorisë.' });
  }
}

async function deleteCategory(req, res) {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Kategoria nuk u gjet.' });
    }
    res.json({ message: 'Kategoria u fshi me sukses.' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ error: 'Kategoria nuk mund të fshihet sepse ka produkte të lidhura me të.' });
    }
    res.status(500).json({ error: 'Gabim gjatë fshirjes së kategorisë.' });
  }
}

module.exports = { getAllCategories, createCategory, updateCategory, deleteCategory };