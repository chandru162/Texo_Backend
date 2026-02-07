const statusCode = require("http-status").default;

const {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} = require("../utils/token");
const { ApiError } = require("../utils/handler");

const authverify = async (req, res, next) => {
  const accessToken = req.cookies?.accessToken;
  const refreshToken = req.cookies?.refreshToken;
  if (!accessToken && !refreshToken) {
    throw new ApiError(statusCode.NOT_FOUND, "tokens not found");
  }
  const AccessTokenDecode = verifyAccessToken(accessToken);
  const RefreshTokenDecode = verifyRefreshToken(refreshToken);
  if (!AccessTokenDecode && !RefreshTokenDecode) {
    throw new ApiError(statusCode.UNAUTHORIZED, "invalid tokens");
  }
  next();
};

module.exports = authverify;
