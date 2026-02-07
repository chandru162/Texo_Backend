const express = require("express");
const router = express.Router();
const { uploadImage, uploadVideo } = require("../../utils/multer");

// ✅ Image upload
router.post("/image", uploadImage.single("file"), (req, res) => {
  if (!req.file)
    return res.status(400).json({ success: false, message: "No image uploaded" });

  res.status(200).json({
    success: true,
    message: "Image uploaded successfully",
    filePath: `/uploads/images/${req.file.filename}`,
  });
});

// ✅ Video upload
router.post("/video", uploadVideo.single("file"), (req, res) => {
  if (!req.file)
    return res.status(400).json({ success: false, message: "No video uploaded" });

  res.status(200).json({
    success: true,
    message: "Video uploaded successfully",
    filePath: `/uploads/videos/${req.file.filename}`,
  });
});

module.exports = router;
