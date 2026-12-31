import express from "express";

import { getProducts } from "./product.controller.js";

const router = express.Router();

// ========================================
// PRODUCT ROUTES
// ========================================

// GET /api/products
router.get("/", getProducts);

export default router;