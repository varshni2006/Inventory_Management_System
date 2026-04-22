const express = require("express");
const router = express.Router();

const {
  addStockIn,
  addStockOut,
  getStockSummary,
} = require("../controllers/stockController");

router.post("/stock/in", addStockIn);
router.post("/stock/out", addStockOut);
router.get("/stock/summary", getStockSummary);

module.exports = router;