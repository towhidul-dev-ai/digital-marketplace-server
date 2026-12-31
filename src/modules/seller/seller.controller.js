import * as sellerService from "./seller.service.js";

// ========================================
// SELLER OVERVIEW
// ========================================

export const getOverview = async (req, res) => {
  try {
    const overview = await sellerService.getSellerOverview(
      req.seller.id
    );

    return res.status(200).json({
      success: true,
      overview,
    });
  } catch (error) {
    console.error("Seller overview error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load seller overview.",
    });
  }
};

// ========================================
// CREATE PRODUCT
// ========================================

export const createProduct = async (req, res) => {
  try {
    const product = await sellerService.createProduct(
      req.seller.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Product submitted successfully.",
      product,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// GET PRODUCTS
// ========================================

export const getProducts = async (req, res) => {
  try {
    const products = await sellerService.getSellerProducts(
      req.seller.id
    );

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Seller products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch seller products.",
    });
  }
};

// ========================================
// GET SINGLE PRODUCT
// ========================================

export const getProduct = async (req, res) => {
  try {
    const product = await sellerService.getSellerProduct(
      req.seller.id,
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product.",
    });
  }
};

// ========================================
// UPDATE PRODUCT
// ========================================

export const updateProduct = async (req, res) => {
  try {
    const product = await sellerService.updateSellerProduct(
      req.seller.id,
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// ARCHIVE PRODUCT
// ========================================

export const archiveProduct = async (req, res) => {
  try {
    await sellerService.archiveSellerProduct(
      req.seller.id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: "Product archived successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// GET PROFILE
// ========================================

export const getProfile = async (req, res) => {
  try {
    const profile = await sellerService.getSellerProfile(
      req.seller.id
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Seller profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to load seller profile.",
    });
  }
};

// ========================================
// UPDATE PROFILE
// ========================================

export const updateProfile = async (req, res) => {
  try {
    const profile = await sellerService.updateSellerProfile(
      req.seller.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Seller profile updated successfully.",
      profile,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};