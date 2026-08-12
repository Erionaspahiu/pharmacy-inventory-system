const pool = require('../config/db');

async function getAllSuppliers(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM suppliers ORDER BY name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Gabim gjatë marrjes së furnitorëve.' });
  }
}

async function createSupplier(req, res) {
  const { name, contactPerson, phone, email, address } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Emri i furnitorit është i detyrueshëm.' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO suppliers (name, contact_person, phone, email, address) VALUES (?, ?, ?, ?, ?)',
      [name, contactPerson || null, phone || null, email || null, address || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Furnitori u krijua me sukses.' });
  } catch (error) {
    res.status(500).json({ error: 'Gabim gjatë krijimit të furnitorit.' });
  }
}

async function updateSupplier(req, res) {
  const { id } = req.params;
  const { name, contactPerson, phone, email, address } = req.body;
  try {
    const [result] = await pool.query(
      'UPDATE suppliers SET name = ?, contact_person = ?, phone = ?, email = ?, address = ? WHERE id = ?',
      [name, contactPerson || null, phone || null, email || null, address || null, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Furnitori nuk u gjet.' });
    }
    res.json({ message: 'Furnitori u përditësua me sukses.' });
  } catch (error) {
    res.status(500).json({ error: 'Gabim gjatë përditësimit të furnitorit.' });
  }
}

async function deleteSupplier(req, res) {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM suppliers WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Furnitori nuk u gjet.' });
    }
    res.json({ message: 'Furnitori u fshi me sukses.' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ error: 'Furnitori nuk mund të fshihet sepse ka lote produktesh të lidhura me të.' });
    }
    res.status(500).json({ error: 'Gabim gjatë fshirjes së furnitorit.' });
  }
}

module.exports = { getAllSuppliers, createSupplier, updateSupplier, deleteSupplier };