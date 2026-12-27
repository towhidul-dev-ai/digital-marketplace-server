import express from "express";

import {
  getBuyerOverview,
  getBuyerPurchases,
  getBuyerPurchaseDetails,
  getBuyerReviews,
  createBuyerReview,
  updateBuyerReview,
  deleteBuyerReview,
  getBuyerProfile,
  updateBuyerProfile,
} from "./buyer.controller.js";

const router = express.Router();

// Buyer Dashboard
router.get("/overview", getBuyerOverview);

// Purchases
router.get("/purchases", getBuyerPurchases);
router.get("/purchases/:orderId", getBuyerPurchaseDetails);

// Reviews
router.get("/reviews", getBuyerReviews);
router.post("/reviews", createBuyerReview);
router.patch("/reviews/:reviewId", updateBuyerReview);
router.delete("/reviews/:reviewId", deleteBuyerReview);

// Profile
router.get("/profile", getBuyerProfile);
router.patch("/profile", updateBuyerProfile);

export default router;