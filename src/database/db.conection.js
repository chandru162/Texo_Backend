const mongoose = require("mongoose");
const env = require('../utils/config');

const DB_URL = env.MONGODB_URI;


const DbConnection = async () => {
  try {
    mongoose.connect(DB_URL)
      .then(() => {
        console.log("MongoDB Connected Successfully ");
      })
      .catch((error) => {
        console.error("Error connecting to MongoDB:", error);
      });
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
  }
};

module.exports = {DbConnection};
