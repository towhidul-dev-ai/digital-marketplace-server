import express from "express";

import {
  getOverview,
  getUsers,
  changeUserRole,
  changeUserStatus,
  getProducts,
  changeProductStatus,
} from "./admin.controller.js";

import {
  authenticateAdmin,
} from "../../config/middleware/verifyRole.js";

const router = express.Router();

// All admin routes require an authenticated admin.
router.use(authenticateAdmin);

router.get("/overview", getOverview);

router.get("/users", getUsers);

router.patch("/users/:id/role", changeUserRole);

router.patch("/users/:id/status", changeUserStatus);

router.get("/products", getProducts);

router.patch("/products/:id/status", changeProductStatus);

export default router;