const express = require("express");
const cors = require("cors");
const healthRoutes = require("./api/healthApi/healthRoutes");
const productRoutes = require("./api/productsApi/productRoutes");
const transactionRoutes = require("./api/transactionsApi/transactionsRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", healthRoutes);
app.use("/api", productRoutes);
app.use("/api", transactionRoutes);

module.exports = app;
