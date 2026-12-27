import express from "express";
import productRoutes from "../modules/product/route.js";
import buyerRoutes from "../modules/buyer/buyer.route.js";



const router = express.Router();

router.use("/products", productRoutes);
router.use("/buyer", buyerRoutes);

export default router;