const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const stockRoutes = require("./routes/stockRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/", productRoutes);
app.use("/", stockRoutes);

app.get("/", (req, res) => {
  res.send("MY INVENTORY BACKEND ON 5001 ✅");
});

sequelize
  .authenticate()
  .then(() => {
    console.log("Database connected successfully ✅");
    app.listen(process.env.PORT || 5001, () => {
      console.log(`Server running on port ${process.env.PORT || 5001} 🚀`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed ❌", err);
  });