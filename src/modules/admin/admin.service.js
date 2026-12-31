import { getDB } from "../../config/db.js";
import { ObjectId } from "mongodb";

const getIdFilter = (id) => {
  const conditions = [{ _id: id }, { id }];

  if (ObjectId.isValid(id)) {
    conditions.push({ _id: new ObjectId(id) });
  }

  return { $or: conditions };
};

// ========================================
// ADMIN OVERVIEW
// ========================================

export const getAdminOverview = async () => {
  const db = getDB();

  const users = db.collection("user");
  const products = db.collection("products");
  const orders = db.collection("orders");

  const [
    totalUsers,
    totalBuyers,
    totalSellers,
    totalAdmins,
    blockedUsers,
    totalProducts,
    approvedProducts,
    pendingProducts,
    totalOrders,
  ] = await Promise.all([
    users.countDocuments({}),
    users.countDocuments({ role: "buyer" }),
    users.countDocuments({ role: "seller" }),
    users.countDocuments({ role: "admin" }),
    users.countDocuments({ accountStatus: "blocked" }),
    products.countDocuments({}),
    products.countDocuments({ status: "approved" }),
    products.countDocuments({ status: "pending" }),
    orders.countDocuments({}),
  ]);

  return {
    totalUsers,
    totalBuyers,
    totalSellers,
    totalAdmins,
    blockedUsers,
    totalProducts,
    approvedProducts,
    pendingProducts,
    totalOrders,
  };
};

// ========================================
// GET USERS
// ========================================

export const getAllUsers = async () => {
  const db = getDB();

  return db.collection("user")
    .find({})
    .project({
      password: 0,
    })
    .sort({ createdAt: -1 })
    .toArray();
};

// ========================================
// UPDATE USER ROLE
// ========================================

export const updateUserRole = async (userId, role, adminId) => {
  const allowedRoles = ["admin", "seller", "buyer"];

  if (!allowedRoles.includes(role)) {
    throw new Error("Invalid user role.");
  }

  if (userId === adminId) {
    throw new Error("You cannot change your own role.");
  }

  const db = getDB();

  const result = await db.collection("user").updateOne(
    getIdFilter(userId),
    {
      $set: {
        role,
        updatedAt: new Date(),
      },
    }
  );

  if (!result.matchedCount) {
    throw new Error("User not found.");
  }

  return { success: true };
};

// ========================================
// BLOCK / UNBLOCK USER
// ========================================

export const updateUserStatus = async (userId, status, adminId) => {
  if (!["active", "blocked"].includes(status)) {
    throw new Error("Invalid account status.");
  }

  if (userId === adminId && status === "blocked") {
    throw new Error("You cannot block your own account.");
  }

  const db = getDB();

  const result = await db.collection("user").updateOne(
    getIdFilter(userId),
    {
      $set: {
        accountStatus: status,
        updatedAt: new Date(),
      },
    }
  );

  if (!result.matchedCount) {
    throw new Error("User not found.");
  }

  return { success: true };
};

// ========================================
// GET ALL PRODUCTS
// ========================================

export const getAllAdminProducts = async () => {
  const db = getDB();

  return db.collection("products")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
};

// ========================================
// UPDATE PRODUCT STATUS
// ========================================

export const updateProductStatus = async (
  productId,
  status,
  rejectionReason = ""
) => {
  const allowedStatuses = [
    "approved",
    "rejected",
    "pending",
    "archived",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid product status.");
  }

  const db = getDB();

  const update = {
    status,
    updatedAt: new Date(),
  };

  if (status === "rejected") {
    update.rejectionReason = rejectionReason;
  }

  if (status === "archived") {
    update.archived = true;
  }

  const result = await db.collection("products").updateOne(
    getIdFilter(productId),
    { $set: update }
  );

  if (!result.matchedCount) {
    throw new Error("Product not found.");
  }

  return { success: true };
};