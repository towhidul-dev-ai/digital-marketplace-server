import { createRemoteJWKSet, jwtVerify } from "jose";

const jwksUrl = process.env.AUTH_JWKS_URL;

if (!jwksUrl) {
  throw new Error("AUTH_JWKS_URL is not configured");
}

const JWKS = createRemoteJWKSet(new URL(jwksUrl));

const verifyToken = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const token = authorization.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token is missing",
      });
    }

    const { payload } = await jwtVerify(token, JWKS, {
      issuer: process.env.BETTER_AUTH_URL,
    });

    if (!payload.sub) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
    }

    // Store the authenticated user's ID.
    // Do not trust a user ID sent by the frontend.
    req.auth = {
      userId: payload.sub,
    };

    next();
  } catch (error) {
    console.error("JWT verification error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};

export default verifyToken;