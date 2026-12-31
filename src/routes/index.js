import express from "express";

import productRoutes from "../modules/product/product.route.js";
import buyerRoutes from "../modules/buyer/buyer.route.js";

const router = express.Router();

// ========================================
// PRODUCT ROUTES
// ========================================
router.use("/products", productRoutes);

// ========================================
// BUYER ROUTES
// ========================================
router.use("/buyer", buyerRoutes);

export default router;