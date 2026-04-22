const { QueryTypes } = require("sequelize");
const sequelize = require("../config/db");
const Product = require("../models/productModel");
const StockTransaction = require("../models/stockTransactionModel");

const addStockIn = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity || Number(quantity) <= 0) {
      return res.status(400).json({
        message: "Valid product_id and quantity greater than 0 are required",
      });
    }

    const product = await Product.findByPk(product_id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const stockEntry = await StockTransaction.create({
      product_id: Number(product_id),
      type: "IN",
      quantity: Number(quantity),
    });

    res.status(201).json({
      message: "Stock added successfully",
      stockEntry,
    });
  } catch (error) {
    console.error("Stock IN error:", error);
    res.status(500).json({ message: "Error adding stock" });
  }
};

const addStockOut = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity || Number(quantity) <= 0) {
      return res.status(400).json({
        message: "Valid product_id and quantity greater than 0 are required",
      });
    }

    const product = await Product.findByPk(product_id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const result = await sequelize.query(
      `
      SELECT
        COALESCE(SUM(CASE WHEN type = 'IN' THEN quantity ELSE 0 END), 0) -
        COALESCE(SUM(CASE WHEN type = 'OUT' THEN quantity ELSE 0 END), 0) AS stock
      FROM stock_transactions
      WHERE product_id = ?
      `,
      {
        replacements: [product_id],
        type: QueryTypes.SELECT,
      }
    );

    const currentStock = Number(result[0].stock) || 0;

    if (Number(quantity) > currentStock) {
      return res.status(400).json({
        message: "Insufficient stock. Stock cannot go below 0",
        currentStock,
      });
    }

    const stockEntry = await StockTransaction.create({
      product_id: Number(product_id),
      type: "OUT",
      quantity: Number(quantity),
    });

    res.status(201).json({
      message: "Stock reduced successfully",
      stockEntry,
      currentStockAfter: currentStock - Number(quantity),
    });
  } catch (error) {
    console.error("Stock OUT error:", error);
    res.status(500).json({ message: "Error reducing stock" });
  }
};

const getStockSummary = async (req, res) => {
  try {
    const result = await sequelize.query(
      `
      SELECT
        p.id,
        p.name,
        p.sku,
        p.category,
        COALESCE(SUM(CASE WHEN s.type = 'IN' THEN s.quantity ELSE 0 END), 0) -
        COALESCE(SUM(CASE WHEN s.type = 'OUT' THEN s.quantity ELSE 0 END), 0) AS stock
      FROM products p
      LEFT JOIN stock_transactions s ON p.id = s.product_id
      GROUP BY p.id, p.name, p.sku, p.category
      ORDER BY p.id ASC
      `,
      {
        type: QueryTypes.SELECT,
      }
    );

    const formattedProducts = result.map((item) => ({
      ...item,
      stock: Number(item.stock) || 0,
    }));

    const totalProducts = formattedProducts.length;
    const lowStockItems = formattedProducts.filter((item) => item.stock < 10);

    res.status(200).json({
      totalProducts,
      lowStockCount: lowStockItems.length,
      products: formattedProducts,
      lowStockItems,
    });
  } catch (error) {
    console.error("Stock summary error:", error);
    res.status(500).json({ message: "Error fetching stock summary" });
  }
};

module.exports = {
  addStockIn,
  addStockOut,
  getStockSummary,
};