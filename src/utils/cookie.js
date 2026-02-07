const  R_cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production", // use secure cookies only in prod
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};
const A_cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production", // use secure cookies only in prod
  sameSite: "strict",
  maxAge: 15 * 60 * 1000, // 15 minutes
};


module.exports = {
  R_cookieOptions,
  A_cookieOptions
}