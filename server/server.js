require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const nodemailer = require("nodemailer");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

// ==========================
// DB
// ==========================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ DB Connected"))
  .catch(err => console.log(err));

// ==========================
// EMAIL SETUP
// ==========================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ==========================
// LEAD SCHEMA
// ==========================
const leadSchema = new mongoose.Schema({
  name: String,
  phone: String,
  email: String,
  message: String,
  userType: String,
  service: String,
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

const Lead = mongoose.model("Lead", leadSchema);

// ==========================
// SUBSCRIBE SCHEMA
// ==========================
const subscribeSchema = new mongoose.Schema({
  email: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Subscriber = mongoose.model("Subscriber", subscribeSchema);

// ==========================
// CREATE ORDER
// ==========================
app.post("/api/leads", async (req, res) => {
  try {
    const { name, phone, email, message, userType, service } = req.body;

    const orderId = "BSB" + Date.now();

    const newLead = new Lead({
      name,
      phone,
      email,
      message,
      userType,
      service,
      orderId,
    });

    await newLead.save();

    const dateTime = new Date().toLocaleString();

    // ==========================
    // 📩 ADMIN EMAIL
    // ==========================
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: "🔥 New Order Received",
      html: `
        <h2>New Order 🐔</h2>
        <p><b>Order ID:</b> ${orderId}</p>
        <p><b>Name:</b> ${name}</p>
        <p><b>Phone:</b> ${phone}</p>
        <p><b>Email:</b> ${email || "Not Provided"}</p>
        <p><b>Service:</b> ${service}</p>
      `,
    });

    // ==========================
    // 📩 CUSTOMER EMAIL
    // ==========================


if (email) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "✅ Order Confirmed - BSB Poultry Farms",
    html: `
    <div style="margin:0; padding:0; background:#eef7f0; font-family:Arial, sans-serif;">
      
      <div style="max-width:550px; margin:30px auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.1);">
        
        <!-- HEADER -->
        <div style="background:linear-gradient(90deg,#15803d,#22c55e); padding:20px; text-align:center; color:white;">
          <h1 style="margin:0;">🐔 BSB Poultry Farms</h1>
          <p style="margin:5px 0 0;">Order Confirmation</p>
        </div>

        <!-- BODY -->
        <div style="padding:25px;">
          
          <h2 style="color:#16a34a; text-align:center; margin-top:0;">
            ✅ Your Order is Confirmed
          </h2>

          <p style="text-align:center; color:#444;">
            Thank you for choosing us! We will contact you soon.
          </p>

          <!-- ORDER BOX -->
          <div style="background:#f8fafc; border-radius:10px; padding:15px; margin-top:20px;">
            
            <p><b>📦 Order ID:</b> ${orderId}</p>
            <p><b>📅 Date:</b> ${dateTime}</p>
            <p><b>👤 Name:</b> ${name}</p>
            <p><b>📞 Phone:</b> ${phone}</p>
            <p><b>🛒 Service:</b> ${service}</p>

          </div>

          <!-- BUTTON -->
          <div style="text-align:center; margin:25px 0;">
            <a href="https://broker-app-e4nn.onrender.com/track"
              style="background:#16a34a; color:white; padding:12px 25px; border-radius:6px; text-decoration:none; font-weight:bold; display:inline-block;">
              Track Your Order 📦
            </a>
          </div>

          <hr style="border:none; border-top:1px solid #eee;">

          <!-- FOOTER -->
          <div style="text-align:center; color:#555; font-size:14px;">
            <p style="margin:5px 0;"><strong>BSB Poultry Farms</strong></p>
            <p style="margin:5px 0;">📍 Lumbai, Bandgaon</p>
            <p style="margin:5px 0;">📞 8296491353</p>
          </div>

          <p style="text-align:center; margin-top:15px; color:#777;">
            Thank you ❤️
          </p>

        </div>
      </div>

    </div>
    `,
  });

  console.log("📩 Premium Order Email Sent");
}    
    // if (email) {
      // await transporter.sendMail({
        // from: process.env.EMAIL_USER,
        // to: email,
        // subject: "✅ Order Confirmed - BSB Poultry",
        // html: `
          // <div style="font-family:sans-serif">
            // <h2>🐔 BSB Poultry Farms</h2>
            // <h3>✅ Order Confirmed</h3>
// 
            // <p><b>Order ID:</b> ${orderId}</p>
            // <p><b>Date:</b> ${dateTime}</p>
// 
            // <p>We will contact you soon.</p>
// 
            // <br/>
            // <p>📞 8296491353</p>
            // <p>Thank you ❤️</p>
          // </div>
        // `,
      // });
// 
      // console.log("📩 Customer Email Sent");
    // }

    // ==========================
    // 📱 SMS (optional)
    // ==========================
    try {
      if (process.env.FAST2SMS_API_KEY) {
        await axios.post(
          "https://www.fast2sms.com/dev/bulkV2",
          {
            route: "q",
            message: `Order Confirmed. ID: ${orderId}`,
            language: "english",
            numbers: phone,
          },
          {
            headers: {
              authorization: process.env.FAST2SMS_API_KEY,
              "Content-Type": "application/json",
            },
          }
        );
      }
    } catch (err) {
      console.log("❌ SMS ERROR:", err.response?.data);
    }

    res.json({
      success: true,
      orderId,
      dateTime,
    });

  } catch (err) {
    console.log("❌ ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ==========================
// ✅ SUBSCRIBE API (FIXED)
// ==========================
app.post("/api/subscribe", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.includes("@")) {
      return res.status(400).json({ message: "Valid email required" });
    }

    const newSub = new Subscriber({ email });
    await newSub.save();




    await transporter.sendMail({
  from: process.env.EMAIL_USER,
  to: email,
  subject: "🎉 Welcome to BSB Poultry Farms 🐔",
  html: `
  <div style="margin:0; padding:0; background:#eef7f0; font-family:Arial, sans-serif;">
    
    <div style="max-width:520px; margin:30px auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 8px 25px rgba(0,0,0,0.1);">
      
      <!-- HEADER -->
      <div style="background:linear-gradient(90deg,#16a34a,#22c55e); padding:20px; text-align:center; color:white;">
        <h1 style="margin:0; font-size:24px;">🐔 BSB Poultry Farms</h1>
        <p style="margin:5px 0 0; font-size:14px;">Nature’s Quality in Every Bite</p>
      </div>

      <!-- BODY -->
      <div style="padding:25px;">
        
        <h2 style="color:#16a34a; text-align:center; margin-top:0;">
          Welcome 🎉
        </h2>

        <p style="text-align:center; color:#444;">
          Thank you for subscribing!
        </p>

        <p style="margin-top:20px; font-weight:bold; color:#333;">
          You will receive:
        </p>

        <ul style="line-height:2; color:#444; padding-left:20px;">
          <li>🐔 Poultry Updates</li>
          <li>🥚 Fresh Stock Alerts</li>
          <li>💰 Best Offers</li>
        </ul>

        <!-- BUTTON -->
        <div style="text-align:center; margin:25px 0;">
          <a href="https://broker-app-e4nn.onrender.com"
            style="background:#16a34a; color:white; padding:12px 25px; border-radius:6px; text-decoration:none; font-weight:bold; display:inline-block;">
            Visit Our Website 🌐
          </a>
        </div>

        <hr style="border:none; border-top:1px solid #eee;">

        <!-- FOOTER -->
        <div style="text-align:center; color:#555; font-size:14px;">
          <p style="margin:5px 0;"><strong>BSB Poultry Farms</strong></p>
          <p style="margin:5px 0;">📍 Lumbai, Bandgaon</p>
          <p style="margin:5px 0;">📞 8296491353</p>
        </div>

        <p style="text-align:center; margin-top:15px; color:#777;">
          Thank you ❤️
        </p>

      </div>
    </div>

  </div>
  `,
});

    res.json({ success: true });

  } catch (err) {
    console.log("❌ SUBSCRIBE ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ==========================
// 🔍 TRACK ORDER (FIX)
// ==========================
app.get("/api/track/:orderId", async (req, res) => {
  try {
    const orderId = req.params.orderId;

    const order = await Lead.findOne({ orderId });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);

  } catch (err) {
    console.log("❌ TRACK ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});


// ==========================
// ❌ DELETE ORDER (ADMIN)
// ==========================
app.delete("/api/leads/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const deleted = await Lead.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.json({ success: true });

  } catch (err) {
    console.log("❌ DELETE ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});



// ==========================
// 🔄 UPDATE ORDER STATUS (ADMIN)
// ==========================
app.put("/api/update-status/:orderId", async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.orderId;

    const order = await Lead.findOne({ orderId });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();

    // ==========================
    // 📩 EMAIL UPDATE TO CUSTOMER
    // ==========================
    if (order.email) {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: order.email,
        subject: `📦 Order ${status} - BSB Poultry`,
        html: `
          <h2>🐔 BSB Poultry Farms</h2>
          <h3>Order Status Updated</h3>

          <p><b>Order ID:</b> ${orderId}</p>
          <p><b>Status:</b> ${status}</p>

          <p>Thank you ❤️</p>
        `,
      });
    }

    // ==========================
    // 📱 WHATSAPP MESSAGE (LINK)
    // ==========================
    const whatsappMsg = `🐔 BSB Poultry Farms

📦 Order ID: ${orderId}
🔔 Status: ${status}

Thank you ❤️`;

    console.log(
      `Send WhatsApp manually: https://wa.me/91${order.phone}?text=${encodeURIComponent(
        whatsappMsg
      )}`
    );

    res.json({ success: true });

  } catch (err) {
    console.log("❌ STATUS UPDATE ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ==========================
app.listen(5000, () =>
  console.log("🚀 Server running on port 5000")
);