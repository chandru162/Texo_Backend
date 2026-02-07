const multer = require("multer");
const path = require("path");

// ✅ Image Storage
const imageStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../upload/image"));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + "-img" + ext);
  },
});

// ✅ Video Storage
const videoStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../upload/video"));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + "-vid" + ext);
  },
});

// ✅ File filters
const fileFilter = (req, file, cb) => {
  const allowedImages = ["image/jpeg", "image/png", "image/jpg"];
  const allowedVideos = ["video/mp4", "video/mkv", "video/webm"];

  if (allowedImages.includes(file.mimetype) || allowedVideos.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type! Only images/videos allowed"), false);
  }
};

const uploadImage = multer({ storage: imageStorage, fileFilter });
const uploadVideo = multer({ storage: videoStorage, fileFilter });

module.exports = { uploadImage, uploadVideo };
