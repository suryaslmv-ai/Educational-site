import React from "react";
import ReactDOM from "react-dom/client";
import OtpVerification from "./OtpVerification.jsx";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <div className="stage">
      <OtpVerification />
    </div>
  </React.StrictMode>
);
