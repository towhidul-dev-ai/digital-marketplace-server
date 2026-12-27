import { getDB } from "../db.js";

const verifyRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const db = getDB();

      const userCollection = db.collection(
        process.env.AUTH_USER_COLLECTION || "user"
      );

      const user = await userCollection.findOne(
        { id: req.auth.userId },
        {
          projection: {
            id: 1,
            name: 1,
            email: 1,
            role: 1,
            image: 1,
            phone: 1,
            bio: 1,
            accountStatus: 1,
          },
        }
      );

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User account not found",
        });
      }

      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to access this resource",
        });
      }

      if (user.accountStatus === "suspended") {
        return res.status(403).json({
          success: false,
          message: "Your account is suspended",
        });
      }

      // Attach the current database user to the request.
      req.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        phone: user.phone,
        bio: user.bio,
      };

      next();
    } catch (error) {
      console.error("Role verification error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to verify user permissions",
      });
    }
  };
};

export default verifyRole;