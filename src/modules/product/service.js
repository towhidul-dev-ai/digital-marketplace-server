import { getDB } from "../../config/db.js";

export const getAllProducts = async () => {
  const db = getDB();

  return await db.collection("products").find({}).toArray();
};