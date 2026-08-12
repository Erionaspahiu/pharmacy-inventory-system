const express = require("express");
const router = express.Router();
const authenticate = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const {
  getAllSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require("../controllers/supplier.controller");

router.get("/", authenticate, getAllSuppliers);
router.post("/", authenticate, authorize(1, 3), createSupplier);
router.put("/:id", authenticate, authorize(1, 3), updateSupplier);
router.delete("/:id", authenticate, authorize(1), deleteSupplier);

module.exports = router;
