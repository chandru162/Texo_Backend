// // upload.route.js
// const multer = require("multer");
// const path = require("path");
// const express = require("express");
// const router = express.Router();

// const storage = multer.diskStorage({
//   destination: "uploads/",
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + path.extname(file.originalname));
//   },
// });

// const upload = multer({ storage });

// router.post("/upload", upload.single("file"), (req, res) => {
//   res.json({
//     success: true,
//     fileUrl: `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`,
//   });
// });

// module.exports = router;
