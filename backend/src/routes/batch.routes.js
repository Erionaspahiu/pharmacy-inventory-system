const express = require("express");
const router = express.Router();
const authenticate = require("../middlewares/authenticate");
const authorize = require("../middlewares/authorize");
const {
  getAllBatches,
  createBatch,
} = require("../controllers/batch.controller");

router.get("/", authenticate, getAllBatches);
router.post("/", authenticate, authorize(1, 2, 3), createBatch);

module.exports = router;
