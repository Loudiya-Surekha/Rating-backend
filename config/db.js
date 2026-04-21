const mongoose = require("mongoose");

/**
 * Connect to MongoDB using Mongoose.
 *
 * Notes:
 * - Mongoose >= 6 no longer needs: useNewUrlParser, useUnifiedTopology,
 *   useCreateIndex, useFindAndModify. Passing them triggers deprecation warnings.
 * - Make sure your .env file contains a valid MONGODB_URI, e.g.:
 *     MONGODB_URI=mongodb://127.0.0.1:27017/rating_app
 *   or an Atlas URI:
 *     MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/rating_app?retryWrites=true&w=majority
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error(
      "❌ MONGODB_URI is not defined. Please set it in your .env file.\n" +
        "Example: MONGODB_URI=mongodb://127.0.0.1:27017/rating_app"
    );
    process.exit(1);
  }

  // Helpful global settings
  mongoose.set("strictQuery", true); 

  try {
    const conn = await mongoose.connect(uri, {
      // Modern Mongoose (>=6) accepts only these optional tuning flags.
      serverSelectionTimeoutMS: 10000, // fail fast if the server can't be reached
      socketTimeoutMS: 45000,
      family: 4, // prefer IPv4 (avoids some localhost IPv6 issues)
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error:", err.message);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️  MongoDB disconnected");
    });
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;