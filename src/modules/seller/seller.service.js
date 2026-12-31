import { getDB } from "../../config/db.js";
import { ObjectId } from "mongodb";

const getProductIdFilter = (id) => {
  const conditions = [{ _id: id }];

  if (ObjectId.isValid(id)) {
    conditions.push({ _id: new ObjectId(id) });
  }

  return { $or: conditions };
};

const getUserIdFilter = (id) => {
  const conditions = [{ _id: id }, { id }];

  if (ObjectId.isValid(id)) {
    conditions.push({ _id: new ObjectId(id) });
  }

  return { $or: conditions };
};

const editableProductFields = [
  "productName",
  "categoryId",
  "categoryName",
  "shortDescription",
  "fullDescription",
  "thumbnail",
  "previewImages",
  "digitalFileUrl",
  "regularPrice",
  "discountPrice",
  "tags",
  "fileType",
  "fileSize",
];

// ========================================
// SELLER OVERVIEW
// ========================================

export const getSellerOverview = async (sellerId) => {
  const db = getDB();

  const products = db.collection("products");

  const [
    totalProducts,
    approvedProducts,
    pendingProducts,
    rejectedProducts,
  ] = await Promise.all([
    products.countDocuments({ sellerId }),
    products.countDocuments({
      sellerId,
      status: "approved",
    }),
    products.countDocuments({
      sellerId,
      status: "pending",
    }),
    products.countDocuments({
      sellerId,
      status: "rejected",
    }),
  ]);

  return {
    totalProducts,
    approvedProducts,
    pendingProducts,
    rejectedProducts,
  };
};

// ========================================
// CREATE PRODUCT
// ========================================

export const createProduct = async (sellerId, input) => {
  const db = getDB();

  if (
    !input.productName ||
    !input.categoryId ||
    !input.thumbnail ||
    !input.digitalFileUrl
  ) {
    throw new Error("Required product information is missing.");
  }

  const regularPrice = Number(input.regularPrice);
  const discountPrice =
    input.discountPrice === undefined ||
    input.discountPrice === null ||
    input.discountPrice === ""
      ? regularPrice
      : Number(input.discountPrice);

  if (
    !Number.isFinite(regularPrice) ||
    !Number.isFinite(discountPrice) ||
    regularPrice < 0 ||
    discountPrice < 0 ||
    discountPrice > regularPrice
  ) {
    throw new Error("Invalid product pricing.");
  }

  const product = {};

  for (const field of editableProductFields) {
    if (input[field] !== undefined) {
      product[field] = input[field];
    }
  }

  product.sellerId = sellerId;
  product.regularPrice = regularPrice;
  product.discountPrice = discountPrice;
  product.status = "pending";
  product.archived = false;
  product.createdAt = new Date();
  product.updatedAt = new Date();

  const result = await db.collection("products").insertOne(product);

  return {
    ...product,
    _id: result.insertedId,
  };
};

// ========================================
// GET SELLER PRODUCTS
// ========================================

export const getSellerProducts = async (sellerId) => {
  const db = getDB();

  return db.collection("products")
    .find({
      sellerId,
      archived: { $ne: true },
      status: { $ne: "archived" },
    })
    .sort({ createdAt: -1 })
    .toArray();
};

// ========================================
// GET SINGLE PRODUCT
// ========================================

export const getSellerProduct = async (sellerId, productId) => {
  const db = getDB();

  return db.collection("products").findOne({
    ...getProductIdFilter(productId),
    sellerId,
  });
};

// ========================================
// UPDATE PRODUCT
// ========================================

export const updateSellerProduct = async (
  sellerId,
  productId,
  input
) => {
  const db = getDB();

  const update = {};

  for (const field of editableProductFields) {
    if (input[field] !== undefined) {
      update[field] = input[field];
    }
  }

  if (Object.keys(update).length === 0) {
    throw new Error("No valid product fields provided.");
  }

  if (update.regularPrice !== undefined) {
    update.regularPrice = Number(update.regularPrice);
  }

  if (update.discountPrice !== undefined) {
    update.discountPrice = Number(update.discountPrice);
  }

  if (
    (update.regularPrice !== undefined &&
      (!Number.isFinite(update.regularPrice) ||
        update.regularPrice < 0)) ||
    (update.discountPrice !== undefined &&
      (!Number.isFinite(update.discountPrice) ||
        update.discountPrice < 0))
  ) {
    throw new Error("Invalid product pricing.");
  }

  const existing = await db.collection("products").findOne({
    ...getProductIdFilter(productId),
    sellerId,
  });

  if (!existing) {
    throw new Error("Product not found.");
  }

  const regularPrice =
    update.regularPrice ?? existing.regularPrice;

  const discountPrice =
    update.discountPrice ?? existing.discountPrice;

  if (discountPrice > regularPrice) {
    throw new Error("Discount price cannot exceed regular price.");
  }

  update.updatedAt = new Date();

  // Resubmission for admin approval after editing.
  update.status = "pending";

  const result = await db.collection("products").updateOne(
    {
      ...getProductIdFilter(productId),
      sellerId,
    },
    { $set: update }
  );

  if (!result.matchedCount) {
    throw new Error("Product not found.");
  }

  return db.collection("products").findOne({
    ...getProductIdFilter(productId),
    sellerId,
  });
};

// ========================================
// ARCHIVE PRODUCT
// ========================================

export const archiveSellerProduct = async (
  sellerId,
  productId
) => {
  const db = getDB();

  const result = await db.collection("products").updateOne(
    {
      ...getProductIdFilter(productId),
      sellerId,
    },
    {
      $set: {
        archived: true,
        status: "archived",
        updatedAt: new Date(),
      },
    }
  );

  if (!result.matchedCount) {
    throw new Error("Product not found.");
  }

  return { success: true };
};

// ========================================
// GET SELLER PROFILE
// ========================================

export const getSellerProfile = async (sellerId) => {
  const db = getDB();

  return db.collection("user").findOne(
    getUserIdFilter(sellerId),
    {
      projection: {
        password: 0,
      },
    }
  );
};

// ========================================
// UPDATE SELLER PROFILE
// ========================================

export const updateSellerProfile = async (sellerId, input) => {
  const db = getDB();

  const update = {};

  if (typeof input.name === "string") {
    update.name = input.name.trim();
  }

  if (typeof input.bio === "string") {
    update.bio = input.bio.trim();
  }

  if (Object.keys(update).length === 0) {
    throw new Error("Provide a valid name or bio.");
  }

  update.updatedAt = new Date();

  const result = await db.collection("user").updateOne(
    getUserIdFilter(sellerId),
    { $set: update }
  );

  if (!result.matchedCount) {
    throw new Error("Seller account not found.");
  }

  return getSellerProfile(sellerId);
};