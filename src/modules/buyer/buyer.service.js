import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

const getCollection = (name) => {
  return getDB().collection(name);
};

const getOrders = () => getCollection("orders");
const getReviews = () => getCollection("reviews");
const getDownloads = () => getCollection("downloads");
const getProducts = () => getCollection("products");
const getUsers = () =>
  getCollection(process.env.AUTH_USER_COLLECTION || "user");

// ------------------------------------------
// BUYER DASHBOARD OVERVIEW
// ------------------------------------------

export const getBuyerOverviewService = async (buyerId) => {
  const orders = getOrders();
  const reviews = getReviews();
  const downloads = getDownloads();

  const paidFilter = {
    buyerId,
    paymentStatus: "paid",
  };

  const [
    totalPurchases,
    spendingResult,
    totalReviews,
    downloadedProductIds,
    recentPurchases,
    recentDownloads,
  ] = await Promise.all([
    orders.countDocuments(paidFilter),

    orders
      .aggregate([
        { $match: paidFilter },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" },
          },
        },
      ])
      .toArray(),

    reviews.countDocuments({ buyerId }),

    downloads.distinct("productId", { buyerId }),

    orders
      .find({ buyerId })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray(),

    downloads
      .find({ buyerId })
      .sort({ lastAccessedAt: -1 })
      .limit(5)
      .toArray(),
  ]);

  return {
    stats: {
      totalPurchases,
      totalAmountSpent: spendingResult[0]?.total || 0,
      totalDownloadedProducts: downloadedProductIds.length,
      totalReviews,
    },
    recentPurchases,
    recentDownloads,
  };
};

// ------------------------------------------
// BUYER PURCHASES
// ------------------------------------------

export const getBuyerPurchasesService = async (
  buyerId,
  page = 1,
  limit = 10
) => {
  const skip = (page - 1) * limit;

  const [purchases, total] = await Promise.all([
    getOrders()
      .find({ buyerId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    getOrders().countDocuments({ buyerId }),
  ]);

  return {
    purchases,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ------------------------------------------
// BUYER PURCHASE DETAILS
// ------------------------------------------

export const getBuyerPurchaseDetailsService = async (
  buyerId,
  orderId
) => {
  const conditions = [{ orderId }];

  if (ObjectId.isValid(orderId)) {
    conditions.push({ _id: new ObjectId(orderId) });
  }

  return await getOrders().findOne({
    buyerId,
    $or: conditions,
  });
};

// ------------------------------------------
// GET BUYER REVIEWS
// ------------------------------------------

export const getBuyerReviewsService = async (buyerId) => {
  return await getReviews()
    .find({ buyerId })
    .sort({ createdAt: -1 })
    .toArray();
};

// ------------------------------------------
// CHECK PURCHASE ELIGIBILITY
// ------------------------------------------

const hasPurchasedProduct = async (buyerId, productId) => {
  const order = await getOrders().findOne({
    buyerId,
    paymentStatus: "paid",
    "products.productId": productId,
  });

  return Boolean(order);
};

// ------------------------------------------
// CREATE REVIEW
// ------------------------------------------

export const createBuyerReviewService = async (
  buyerId,
  reviewData
) => {
  const { productId, rating, comment } = reviewData;

  const product = await getProducts().findOne({ productId });

  if (!product) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  const eligible = await hasPurchasedProduct(buyerId, productId);

  if (!eligible) {
    throw new Error("PURCHASE_REQUIRED");
  }

  const existingReview = await getReviews().findOne({
    buyerId,
    productId,
  });

  if (existingReview) {
    throw new Error("REVIEW_ALREADY_EXISTS");
  }

  const now = new Date();

  const review = {
    buyerId,
    productId,
    productName: product.name,
    productImage: product.image || null,
    rating,
    comment,
    createdAt: now,
    updatedAt: now,
  };

  const result = await getReviews().insertOne(review);

  return {
    ...review,
    _id: result.insertedId,
  };
};

// ------------------------------------------
// UPDATE OWN REVIEW
// ------------------------------------------

export const updateBuyerReviewService = async (
  buyerId,
  reviewId,
  reviewData
) => {
  if (!ObjectId.isValid(reviewId)) {
    throw new Error("INVALID_REVIEW_ID");
  }

  const updateData = {};

  if (reviewData.rating !== undefined) {
    updateData.rating = reviewData.rating;
  }

  if (reviewData.comment !== undefined) {
    updateData.comment = reviewData.comment;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_REVIEW_FIELDS");
  }

  updateData.updatedAt = new Date();

  const result = await getReviews().findOneAndUpdate(
    {
      _id: new ObjectId(reviewId),
      buyerId,
    },
    {
      $set: updateData,
    },
    {
      returnDocument: "after",
    }
  );

  return result;
};

// ------------------------------------------
// DELETE OWN REVIEW
// ------------------------------------------

export const deleteBuyerReviewService = async (
  buyerId,
  reviewId
) => {
  if (!ObjectId.isValid(reviewId)) {
    throw new Error("INVALID_REVIEW_ID");
  }

  return await getReviews().deleteOne({
    _id: new ObjectId(reviewId),
    buyerId,
  });
};

// ------------------------------------------
// GET BUYER PROFILE
// ------------------------------------------

export const getBuyerProfileService = async (buyerId) => {
  return await getUsers().findOne(
    { id: buyerId },
    {
      projection: {
        id: 1,
        name: 1,
        email: 1,
        image: 1,
        phone: 1,
        bio: 1,
        role: 1,
      },
    }
  );
};

// ------------------------------------------
// UPDATE BUYER PROFILE
// ------------------------------------------

export const updateBuyerProfileService = async (
  buyerId,
  profileData
) => {
  const allowedFields = ["name", "image", "phone", "bio"];

  const updateData = {};

  for (const field of allowedFields) {
    if (profileData[field] !== undefined) {
      updateData[field] = profileData[field];
    }
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_PROFILE_FIELDS");
  }

  updateData.updatedAt = new Date();

  const result = await getUsers().findOneAndUpdate(
    { id: buyerId },
    { $set: updateData },
    { returnDocument: "after" }
  );

  return result;
};