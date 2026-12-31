import * as adminService from "./admin.service.js";

// ========================================
// ADMIN OVERVIEW
// ========================================

export const getOverview = async (req, res) => {
  try {
    const overview = await adminService.getAdminOverview();

    return res.status(200).json({
      success: true,
      overview,
    });
  } catch (error) {
    console.error("Admin overview error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load admin overview.",
    });
  }
};

// ========================================
// GET USERS
// ========================================

export const getUsers = async (req, res) => {
  try {
    const users = await adminService.getAllUsers();

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load users.",
    });
  }
};

// ========================================
// UPDATE USER ROLE
// ========================================

export const changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    await adminService.updateUserRole(
      req.params.id,
      role,
      req.admin.id
    );

    return res.status(200).json({
      success: true,
      message: "User role updated successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// BLOCK / UNBLOCK USER
// ========================================

export const changeUserStatus = async (req, res) => {
  try {
    const { accountStatus } = req.body;

    await adminService.updateUserStatus(
      req.params.id,
      accountStatus,
      req.admin.id
    );

    return res.status(200).json({
      success: true,
      message: "User status updated successfully.",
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
    const products = await adminService.getAllAdminProducts();

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Admin products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load products.",
    });
  }
};

// ========================================
// UPDATE PRODUCT STATUS
// ========================================

export const changeProductStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    await adminService.updateProductStatus(
      req.params.id,
      status,
      rejectionReason
    );

    return res.status(200).json({
      success: true,
      message: "Product status updated successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};