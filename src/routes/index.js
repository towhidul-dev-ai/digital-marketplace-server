import express from "express";

import productRoutes from "../modules/product/product.route.js";
import buyerRoutes from "../modules/buyer/buyer.route.js";
import sellerRoutes from "../modules/seller/seller.route.js";
import adminRoutes from "../modules/admin/admin.route.js";

const router = express.Router();

router.use("/products", productRoutes);
router.use("/buyer", buyerRoutes);
router.use("/seller", sellerRoutes);
router.use("/admin", adminRoutes);

export default router;