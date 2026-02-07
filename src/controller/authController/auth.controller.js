const { authService } = require("../../service/service_Index");
const statusCode = require("http-status").default;
const { ApiError, Response } = require("../../utils/handler");
const { R_cookieOptions, A_cookieOptions } = require("../../utils/cookie");
const catchAsync = require("../../utils/catchAsync");

// ✅ REGISTER
exports.register = catchAsync(async (req, res) => {
  const user = await authService.register(req, res);
  const response = Response(true, user, "OTP sent successfully");
  res.status(statusCode.CREATED).send(response);
});

// ✅ LOGIN (Request OTP)
exports.login = catchAsync(async (req, res) => {
  const result = await authService.login(req, res);
  const response = Response(true, result, "OTP sent successfully");
  res.status(statusCode.OK).send(response);
});

// ✅ VERIFY OTP (Device + Token)
exports.verify = catchAsync(async (req, res) => {
  // pass everything to service
  const result = await authService.verify(req, res);
  // set cookies safely
  // if (result.refreshToken && result.accessToken) {
  //   res.cookie("accessToken", result.accessToken.token, A_cookieOptions);
  //   res.cookie("refreshToken", result.refreshToken.token, R_cookieOptions);
  // }

  const response = Response(
    true,
    result,
    "User verified successfully"
  );
  res.status(statusCode.OK).send(response);
});

// ✅ REFRESH TOKEN
exports.refresh = catchAsync(async (req, res) => {
  const result = await authService.refresh(req, res);

  const response = Response(
    true,
    result,
    "User refreshed successfully"
  );
  res.status(statusCode.OK).send(response);
});

// ✅ LOGOUT (per device)
exports.logout = catchAsync(async (req, res) => {

  const result = await authService.logout(req, res);

  // res.clearCookie("accessToken", A_cookieOptions);
  // res.clearCookie("refreshToken", R_cookieOptions);

  const response = Response(true, result, "User logged out successfully");
  res.status(statusCode.OK).send(response);
});

// ✅ LOGOUT ALL DEVICES
exports.logoutAll = catchAsync(async (req, res) => {
  const result = await authService.logoutAll(req, res);
  const response = Response(true, result, "User logged out from all devices");
  res.status(statusCode.OK).send(response)
})

// ✅ BLOCK USER (admin use)
exports.blockUser = catchAsync(async (req, res) => {
  const result = await authService.blockUser(req, res);
  const response = Response(true, result, "User blocked successfully");
  res.status(statusCode.OK).send(response);
});
