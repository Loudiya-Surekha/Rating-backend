const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    minlength: 20,
    maxlength: 60,
    required: true
  },
  email: {
    type: String,
    unique: true,
    required: true,
    match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"]
  },
  password: {
    type: String,
    required: true
  },
  address: {
    type: String,
    maxlength: 400
  },
  role: {
    type: String,
    enum: ["ADMIN", "USER", "OWNER"],
    default: "USER"
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);