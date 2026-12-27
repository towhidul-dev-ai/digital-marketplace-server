
import { timingSafeEqual } from "node:crypto";

import {
  getBuyerOverviewService,
  getBuyerPurchasesService,
  getBuyerPurchaseDetailsService,
  getBuyerReviewsService,
  createBuyerReviewService,
  updateBuyerReviewService,
  deleteBuyerReviewService,
  getBuyerProfileService,
  updateBuyerProfileService,
} from "./buyer.service.js";

// ------------------------------------------
// AUTHENTICATION HELPER
// ------------------------------------------

const getAuthenticatedBuyerId = (req, res) => {
  const expectedSecret = process.env.INTERNAL_API_SECRET;
  const receivedSecret = req.get("x-internal-api-secret");

  if (!expectedSecret || !receivedSecret) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });

    return null;
  }

  const expectedBuffer = Buffer.from(expectedSecret);
  const receivedBuffer = Buffer.from(receivedSecret);

  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    res.status(401).json({
      success: false,
      message: "Invalid internal authentication.",
    });

    return null;
  }

  const buyerId = req.get("x-auth-user-id");
  const role = req.get("x-auth-user-role");

  if (!buyerId || role !== "buyer") {
    res.status(403).json({
      success: false,
      message: "Buyer access required.",
    });

    return null;
  }

  return buyerId;
};

// ------------------------------------------
// OVERVIEW
// ------------------------------------------

export const getBuyerOverview = async (req, res) => {
  try {
    const buyerId = getAuthenticatedBuyerId(req, res);

    if (!buyerId) return;

    const result = await getBuyerOverviewService(buyerId);

    return res.status(200).json({
      success: true,
      message: "Buyer overview retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Buyer overview error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve buyer overview",
    });
  }
};

// ------------------------------------------
// PURCHASES
// ------------------------------------------

export const getBuyerPurchases = async (req, res) => {
  try {
    const buyerId = getAuthenticatedBuyerId(req, res);

    if (!buyerId) return;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const result = await getBuyerPurchasesService(
      buyerId,
      page,
      limit
    );

    return res.status(200).json({
      success: true,
      message: "Purchases retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Buyer purchases error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve purchases",
    });
  }
};

export const getBuyerPurchaseDetails = async (req, res) => {
  try {
    const buyerId = getAuthenticatedBuyerId(req, res);

    if (!buyerId) return;

    const purchase = await getBuyerPurchaseDetailsService(
      buyerId,
      req.params.orderId
    );

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Purchase details retrieved successfully",
      data: purchase,
    });
  } catch (error) {
    console.error("Purchase details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve purchase details",
    });
  }
};

// ------------------------------------------
// REVIEWS
// ------------------------------------------

export const getBuyerReviews = async (req, res) => {
  try {
    const buyerId = getAuthenticatedBuyerId(req, res);

    if (!buyerId) return;

    const reviews = await getBuyerReviewsService(buyerId);

    return res.status(200).json({
      success: true,
      message: "Reviews retrieved successfully",
      data: reviews,
    });
  } catch (error) {
    console.error("Get reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve reviews",
    });
  }
};

export const createBuyerReview = async (req, res) => {
  try {
    const buyerId = getAuthenticatedBuyerId(req, res);

    if (!buyerId) return;

    const { productId, rating, comment } = req.body;

    if (
      typeof productId !== "string" ||
      !productId.trim() ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      typeof comment !== "string" ||
      !comment.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "A product, rating from 1 to 5, and comment are required",
      });
    }

    const review = await createBuyerReviewService(buyerId, {
      productId: productId.trim(),
      rating,
      comment: comment.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Review created successfully",
      data: review,
    });
  } catch (error) {
    if (error.message === "PRODUCT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (error.message === "PURCHASE_REQUIRED") {
      return res.status(403).json({
        success: false,
        message: "You can only review products you have purchased successfully",
      });
    }

    if (error.message === "REVIEW_ALREADY_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    console.error("Create review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create review",
    });
  }
};

export const updateBuyerReview = async (req, res) => {
  try {
    const buyerId = getAuthenticatedBuyerId(req, res);

    if (!buyerId) return;

    const { rating, comment } = req.body;

    if (rating === undefined && comment === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide a rating or comment to update",
      });
    }

    if (
      rating !== undefined &&
      (!Number.isInteger(rating) || rating < 1 || rating > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (
      comment !== undefined &&
      (typeof comment !== "string" || !comment.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    const review = await updateBuyerReviewService(
      buyerId,
      req.params.reviewId,
      {
        ...(rating !== undefined && { rating }),
        ...(comment !== undefined && { comment: comment.trim() }),
      }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: review,
    });
  } catch (error) {
    if (error.message === "INVALID_REVIEW_ID") {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    console.error("Update review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update review",
    });
  }
};

export const deleteBuyerReview = async (req, res) => {
  try {
    const buyerId = getAuthenticatedBuyerId(req, res);

    if (!buyerId) return;

    const result = await deleteBuyerReviewService(
      buyerId,
      req.params.reviewId
    );

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    if (error.message === "INVALID_REVIEW_ID") {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    console.error("Delete review error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
};

// ------------------------------------------
// PROFILE
// ------------------------------------------

export const getBuyerProfile = async (req, res) => {
  try {
    const buyerId = getAuthenticatedBuyerId(req, res);

    if (!buyerId) return;

    const profile = await getBuyerProfileService(buyerId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Buyer profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: profile,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve profile",
    });
  }
};

export const updateBuyerProfile = async (req, res) => {
  try {
    const buyerId = getAuthenticatedBuyerId(req, res);

    if (!buyerId) return;

    const { name, image, phone, bio } = req.body;

    const profile = await updateBuyerProfileService(buyerId, {
      name,
      image,
      phone,
      bio,
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Buyer profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: profile,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};
