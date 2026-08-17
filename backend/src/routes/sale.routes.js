const express = require("express");
const router = express.Router();
const authenticate = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const {
  getAllSales,
  getSaleById,
  createSale,
} = require("../controllers/sale.controller");

router.get("/", authenticate, getAllSales);
router.get("/:id", authenticate, getSaleById);
router.post("/", authenticate, authorize(1, 2), createSale);

module.exports = router;
