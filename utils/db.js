const mongoose = require("mongoose");

const connectToDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to db successfully");
  } catch (error) {
    console.error(error);
    throw error;
  }
};

module.exports = { connectToDB };
