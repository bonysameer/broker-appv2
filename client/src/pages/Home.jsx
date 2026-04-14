import React, { useState } from "react";
import axios from "axios";
import InstallButton from "../components/InstallButton";

export default function Home() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email:"",
    message: "",
    userType: "",
    service: "",
  });

  const [email, setEmail] = useState("");

  // ✅ NEW: Toast state
  const [toast, setToast] = useState("");
  const [showToast, setShowToast] = useState(false);

  const showMessage = (msg) => {
    setToast(msg);
    setShowToast(true);

    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const API_URL = "https://broker-app-e4nn.onrender.com/api/leads";
  const LOCAL_URL = "http://localhost:5000/api/leads";

  // ✅ FORM SUBMIT

  // ✅ FORM SUBMIT


  const handleSubmit = async (e) => {
  e.preventDefault();

  // ✅ Phone validation
  if (!/^[6-9]\d{9}$/.test(formData.phone)) {
    showMessage("❌ Invalid phone number");
    return;
  }

  try {
    let res;
    try {
      res = await axios.post(API_URL, formData);
    } catch {
      res = await axios.post(LOCAL_URL, formData);
    }

    const orderId = res.data.orderId;

    showMessage(`✅ Order Submitted! ID: ${orderId}`);

    const now = new Date().toLocaleString();

    const whatsappMessage = `
🐔 *BSB Poultry Farms*

✅ Your Order is Confirmed

📦 Order ID: ${orderId}
📅 Date: ${now}

🙏 Thank you for choosing us!
We will contact you soon.

📞 8296491353
    `;

    // ✅ SMALL DELAY (IMPORTANT FIX)
    setTimeout(() => {
      const url = `https://wa.me/91${formData.phone}?text=${encodeURIComponent(
        whatsappMessage
      )}`;

      const win = window.open(url, "_blank");

      if (!win) {
        showMessage("⚠️ Please allow popups for WhatsApp");
      }
    }, 500);

    // ✅ Admin WhatsApp (optional)
    setTimeout(() => {
      window.open(
        `https://wa.me/918296491353?text=${encodeURIComponent(
          `New Order\nID: ${orderId}\nName: ${formData.name}\nPhone: ${formData.phone}`
        )}`,
        "_blank"
      );
    }, 800);

    // ✅ RESET FORM
    setFormData({
      name: "",
      phone: "",
      email: "",
      message: "",
      userType: "",
      service: "",
    });

  } catch {
    showMessage("❌ Error submitting form");
  }
};

// const handleSubmit = async (e) => {
    // e.preventDefault();
// 
    // try {
      // let res;
      // try {
        // res = await axios.post(API_URL, formData);
      // } catch {
        // res = await axios.post(LOCAL_URL, formData);
      // }
// 
      // ❌ alert remove
      // ✅ toast add
      // showMessage(`✅ Order Submitted! ID: ${res.data.orderId}`);
// 
      // window.open(
        // `https://wa.me/918296491353?text=Order ID: ${res.data.orderId}`,
        // "_blank"
      // );
// 
      // setFormData({
        // name: "",
        // phone: "",
        // message: "",
        // userType: "",
        // service: "",
      // });
// 
    // } catch {
      // showMessage("❌ Error submitting form");
    // }
  // };
// 
  // ✅ SUBSCRIBE
  const handleSubscribe = async () => {
    try {
      try {
        await axios.post(
          "https://broker-app-e4nn.onrender.com/api/subscribe",
          { email }
        );
      } catch {
        await axios.post(
          "http://localhost:5000/api/subscribe",
          { email }
        );
      }

      // ❌ alert remove
      showMessage("🎉 Subscribed Successfully!");
      setEmail("");

    } catch (err) {
      console.error(err);
      showMessage("❌ Failed to subscribe");
    }
  };

  return (
    <div className="min-h-screen bg-[#eef7f0] font-sans">

      {/* ✅ TOAST MESSAGE (TOP RIGHT) */}

      {showToast && (
  <div className="fixed inset-0 flex items-center justify-center z-50">

    {/* 🔥 Background blur */}
    <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>

    {/* 🔥 Message Box */}
    <div className="relative bg-white px-8 py-5 rounded-xl shadow-2xl text-center animate-fade-in">

      <p className="text-lg font-semibold text-gray-800">
        {toast}
      </p>

    </div>

  </div>
)}
      {/* {showToast && ( */}
        {/* <div className="fixed top-5 right-5 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-in"> */}
          {/* {toast} */}
        {/* </div> */}
      {/* )} */}
{/*  */}
      {/* 🌿 HEADER */}
      <div className="bg-gradient-to-r from-green-200 via-green-100 to-green-300 p-6 flex flex-wrap justify-between items-center shadow-md">

        <div>
          <h1 className="text-4xl font-extrabold text-green-900 flex items-center gap-2">
            🌿 BSB Poultry Farms
          </h1>
          <p className="text-green-800 font-medium text-lg">
            Nature’s Quality in Every Bite 🐔
          </p>
        </div>

        <div className="text-right text-green-900 text-sm font-semibold">
          <p>Lumbai, Bandgaon, P.O Bandgaon</p>
          <p>P.S Bandgaon, Near Police Station</p>
          <p>📞 8296491353</p>
          <p>📧 bsbpoultry@gmail.com</p>

          <div className="mt-2 flex gap-2 justify-end flex-wrap">
            <a
              href="https://wa.me/918296491353"
              target="_blank"
              className="bg-green-600 text-white px-4 py-1 rounded shadow hover:bg-green-700"
            >
              WhatsApp
            </a>

            <a
              href="/track"
              className="bg-blue-500 text-white px-4 py-1 rounded"
            >
              Track Order
            </a>

            {/* <button className="bg-yellow-400 px-4 py-1 rounded shadow hover:bg-yellow-500"> */}
              {/* Download App */}
                <InstallButton/>
            {/* </button> */}
          </div>
        </div>
      </div>

      {/* 🌿 FORM */}
      <div className="flex justify-center -mt-16 px-4">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md border"
        >
          <h2 className="text-xl font-bold mb-4 text-center text-gray-800">
            Submit Your Requirement
          </h2>

          <input name="name" placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full mb-2 p-2 border rounded-lg"
          />

          <input
            name="email"
            placeholder="Email (optional)"
            value={formData.email}
            onChange={handleChange}
            className="w-full mb-2 p-2 border rounded-lg"
          />

          <input name="phone" placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
            className="w-full mb-2 p-2 border rounded-lg"
          />

          <select name="userType"
            value={formData.userType}
            onChange={handleChange}
            required
            className="w-full mb-2 p-2 border rounded-lg"
          >
            <option value="">Select Type</option>
            <option value="Buyer">I am Buyer</option>
            <option value="Seller">I am Seller</option>
          </select>

          <select name="service"
            value={formData.service}
            onChange={handleChange}
            required
            className="w-full mb-2 p-2 border rounded-lg"
          >
            <option value="">Select Service</option>
            <option value="Poultry">Poultry</option>
            <option value="Land">Land</option>
            <option value="Farm">Farm</option>
          </select>

          <textarea name="message"
            placeholder="Enter details..."
            value={formData.message}
            onChange={handleChange}
            required
            className="w-full mb-3 p-2 border rounded-lg"
          />

          <button className="w-full bg-green-700 text-white py-2 rounded-lg hover:bg-green-800">
            Submit Now
          </button>
        </form>
      </div>

      {/* 🌿 SERVICES */}
      <div className="grid md:grid-cols-3 gap-6 p-6 mt-10 text-center">
        <div className="bg-white p-5 rounded-xl shadow hover:scale-105 transition">
          <h3 className="font-bold text-lg">🐔 Premium Chicken</h3>
          <p>Top quality broiler & poultry supply.</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow hover:scale-105 transition">
          <h3 className="font-bold text-lg">🥚 Fresh Eggs</h3>
          <p>Farm fresh & nutritious eggs.</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow hover:scale-105 transition">
          <h3 className="font-bold text-lg">🌾 Farm Support</h3>
          <p>Complete poultry solutions.</p>
        </div>
      </div>

      {/* 🌿 MAP */}
      <div className="p-6">
        <iframe
          title="map"
          src="https://maps.google.com/maps?q=bandgaon&t=&z=13&ie=UTF8&iwloc=&output=embed"
          className="w-full h-64 rounded-lg shadow"
        />
      </div>

      {/* 🌿 FOOTER */}
      <div className="bg-green-900 text-white p-6 grid md:grid-cols-3 gap-4">

        <div>
          <h3 className="font-bold text-lg">BSB Poultry Farms</h3>
          <p>Nature’s Quality in Every Bite</p>
        </div>

        <div>
          <h3 className="font-bold">Quick Links</h3>
          <p>Home</p>
          <p>Services</p>
          <p>Contact</p>
        </div>

        <div>
          <h3 className="font-bold">Stay Updated</h3>

          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
            className="p-2 rounded text-black w-full"
          />

          <button
            onClick={handleSubscribe}
            className="bg-green-500 mt-2 px-3 py-1 rounded"
          >
            Sign Up
          </button>
        </div>

      </div>

      {/* 🌿 FLOATING WHATSAPP */}
      <a
        href="https://wa.me/918296491353"
        className="fixed bottom-5 right-5 bg-green-600 text-white p-4 rounded-full shadow-lg hover:bg-green-700"
      >
        💬
      </a>

    </div>
  );
}