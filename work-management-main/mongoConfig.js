const mongoose = require('mongoose');

const mongoconnect = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/workdb");

    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.log("Error:", err);
  }
};

module.exports = mongoconnect;