// app.js
const express = require("express");
const { app, server, io } = require("./server");
const cors = require("cors");
const helmet = require("helmet");
const httpStatus = require("http-status").default || require("http-status");
const { ApiError, Response } = require("./src/utils/handler");
const { DbConnection } = require("./src/database/db.conection");
const cookieParser = require("cookie-parser");
const errorHandler = require("./src/utils/error");
const env = require("./src/utils/config");
const morgan = require('morgan');


// ✅ Import socket handler (only once)
const socketHandler = require("./src/socket");

// ✅ Routers
const allRouters = require("./src/router/v1");
// const mediaRouter = require("./src/router/navigation/media.route");

// ✅ Connect DB
DbConnection();

// ✅ Initialize Socket.io Events
socketHandler(io);

app.use(
  cors({
    origin: "*",
    methods: "*",
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));


app.use(morgan('dev'));


// ✅ Global Error Middleware (before routes)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
    details: err.details || null,
  });
});

// ✅ Root Route
app.get("/", (req, res) => {
  const data = "WELCOME TO ZIPCHAT SERVER!";
  const home = Response(true, data, "zipchat server is running!");
  res.status(httpStatus.OK).send(home);
});

// ✅ API Routes
app.use("/v1", allRouters);

// ✅ Make uploads folder public
app.use("/upload", express.static("src/uploads"));

// ✅ Media Routes
// app.use("/v1/media", mediaRouter);

// ✅ Centralized Error Handler
app.use(errorHandler);

// ✅ Start Server
const PORT = env.PORT;
server.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
