import React, { useState } from "react";
import axios from "axios";

export default function Track() {
  const [orderId, setOrderId] = useState("");
  const [data, setData] = useState(null);

  const API_URL = "https://broker-app-e4nn.onrender.com/api/track";
  const LOCAL_URL = "http://localhost:5000/api/track";

  const handleTrack = async () => {
    try {
      let res;
      try {
        res = await axios.get(`${API_URL}/${orderId}`);
      } catch {
        res = await axios.get(`${LOCAL_URL}/${orderId}`);
      }

      setData(res.data);
    } catch {
      alert("❌ Order not found");
    }
  };

  const getStatusColor = (status) => {
    if (status === "Pending") return "bg-yellow-400";
    if (status === "Confirmed") return "bg-blue-500";
    if (status === "Delivered") return "bg-green-500";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4">

      <div className="bg-white text-black p-6 rounded-xl shadow-xl w-full max-w-md">

        <h2 className="text-2xl font-bold text-center mb-4">
          Track Your Order
        </h2>

        <input
          placeholder="Enter Order ID"
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          className="w-full mb-3 p-3 border rounded"
        />

        <button
          onClick={handleTrack}
          className="w-full bg-purple-600 text-white py-2 rounded"
        >
          Track Now
        </button>

        {data && (
          <div className="mt-6">

            {/* STATUS BADGE */}
            <div className={`text-white text-center py-2 rounded mb-4 ${getStatusColor(data.status)}`}>
              {data.status}
            </div>

            {/* TIMELINE */}
            <div className="space-y-3 text-sm">

              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
                <p>Order Placed</p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${data.status !== "Pending" ? "bg-blue-500" : "bg-gray-300"}`}></span>
                <p>Confirmed</p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${data.status === "Delivered" ? "bg-green-500" : "bg-gray-300"}`}></span>
                <p>Delivered</p>
              </div>

            </div>

            {/* DETAILS */}
            <div className="mt-4 border-t pt-4 text-sm">
              <p><b>Name:</b> {data.name}</p>
              <p><b>Phone:</b> {data.phone}</p>
              <p><b>Service:</b> {data.service}</p>
              <p><b>Date:</b> {new Date(data.createdAt).toLocaleString()}</p>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}


// import React, { useState } from "react";
// import axios from "axios";

// export default function Track() {
//   const [orderId, setOrderId] = useState("");
//   const [data, setData] = useState(null);

//   const API_URL = "https://broker-app-e4nn.onrender.com/api/track";
//   const LOCAL_URL = "http://localhost:5000/api/track";

//   const handleTrack = async () => {
//     try {
//       let res;
//       try {
//         res = await axios.get(`${API_URL}/${orderId}`);
//       } catch {
//         res = await axios.get(`${LOCAL_URL}/${orderId}`);
//       }

//       setData(res.data);
//     } catch {
//       alert("❌ Order not found");
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4">

//       <div className="bg-white text-black p-6 rounded-xl shadow-xl w-full max-w-md">

//         <h2 className="text-2xl font-bold text-center mb-4">
//           Track Your Order
//         </h2>

//         <input
//           placeholder="Enter Order ID"
//           value={orderId}
//           onChange={(e) => setOrderId(e.target.value)}
//           className="w-full mb-3 p-3 border rounded"
//         />

//         <button
//           onClick={handleTrack}
//           className="w-full bg-purple-600 text-white py-2 rounded"
//         >
//           Track Now
//         </button>

//         {data && (
//           <div className="mt-4 border-t pt-4 text-sm">
//             <p><b>Name:</b> {data.name}</p>
//             <p><b>Phone:</b> {data.phone}</p>
//             <p><b>Type:</b> {data.userType}</p>
//             <p><b>Service:</b> {data.service}</p>
//             <p><b>Status:</b> {data.status}</p>
//             <p><b>Date:</b> {new Date(data.createdAt).toLocaleString()}</p>
//           </div>
//         )}

//       </div>
//     </div>
//   );
// }