const Product = require("../models/productModel");

const addProduct = async (req, res) => {
  try {
    const { name, sku, category } = req.body;

    if (!name || !sku || !category) {
      return res.status(400).json({
        message: "Name, SKU, and category are required",
      });
    }

    const existingProduct = await Product.findOne({
      where: { sku: sku.trim() },
    });

    if (existingProduct) {
      return res.status(400).json({
        message: "SKU already exists. Please use a unique SKU",
      });
    }

    const product = await Product.create({
      name: name.trim(),
      sku: sku.trim(),
      category: category.trim(),
    });

    res.status(201).json(product);
  } catch (error) {
    console.error("Add product error:", error);
    res.status(500).json({ message: "Error adding product" });
  }
};

const getProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      order: [["id", "ASC"]],
    });
    res.status(200).json(products);
  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({ message: "Error fetching products" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sku, category } = req.body;

    if (!name || !sku || !category) {
      return res.status(400).json({
        message: "Name, SKU, and category are required",
      });
    }

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const existingSku = await Product.findOne({
      where: { sku: sku.trim() },
    });

    if (existingSku && existingSku.id !== Number(id)) {
      return res.status(400).json({
        message: "SKU already exists. Please use a different SKU",
      });
    }

    await product.update({
      name: name.trim(),
      sku: sku.trim(),
      category: category.trim(),
    });

    res.status(200).json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);
    res.status(500).json({ message: "Error updating product" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.destroy();

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({ message: "Error deleting product" });
  }
};

module.exports = {
  addProduct,
  getProducts,
  updateProduct,
  deleteProduct,
};