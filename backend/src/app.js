const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes");
const categoryRoutes = require("./routes/category.routes");
const productRoutes = require("./routes/product.routes");
const supplierRoutes = require("./routes/supplier.routes");
const batchRoutes = require("./routes/batch.routes");
const saleRoutes = require("./routes/sale.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/batches", batchRoutes);
app.use("/api/sales", saleRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Backend po punon." });
});

module.exports = app;
