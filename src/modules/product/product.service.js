import { getDB } from "../../config/db.js";

// ========================================
// GET ALL PRODUCTS
// ========================================

export const getAllProducts = async () => {
  const db = getDB();

  const products = await db
    .collection("products")
    .find({})
    .toArray();

  return products;
};