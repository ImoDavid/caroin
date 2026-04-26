const mongoose = require("mongoose");
const adminSchema = new mongoose.Schema({
  email: {
    type: String,
    isEmail: true,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    min: 6,
    max: 100,
  },
  password: {
    type: String,
    required: true,
    min: 6,
    max: 100,
  },
  is_verified: {
    type: Number,
    default: 0,
  },
});
const Admin = mongoose.model("Admin", adminSchema);
module.exports = Admin;
