const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
console.log("MongoDB DNS servers:", dns.getServers());
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    console.error("Server will keep running. Update MONGO_URI in .env and restart to connect.");
  }
};

module.exports = connectDB;
