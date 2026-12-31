import express from "express";

import {
  getOverview,
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  archiveProduct,
  getProfile,
  updateProfile,
} from "./seller.controller.js";

import {
  authenticateSeller,
} from "../../config/middleware/verifyRole.js";

const router = express.Router();

// All routes require an authenticated seller.
router.use(authenticateSeller);

router.get("/overview", getOverview);

router.get("/products", getProducts);
router.post("/products", createProduct);
router.get("/products/:id", getProduct);
router.patch("/products/:id", updateProduct);
router.delete("/products/:id", archiveProduct);

router.get("/profile", getProfile);
router.patch("/profile", updateProfile);

export default router;