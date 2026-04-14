const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema({
  name: String,
  phone: String,
  message: String,

  userType: String,   // 🔥 Buyer / Seller
  service: String,    // 🔥 Poultry / Land / etc

  orderId: String,

  status: {
    type: String,
    default: "Pending",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Lead", leadSchema);