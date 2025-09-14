import 'bootstrap/dist/css/bootstrap.min.css';
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import "./styles/auth.css";
import "./styles/login.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Hide the HTML preloader after React mounts
if (typeof window !== 'undefined' && typeof window.__hidePreloader === 'function') {
  window.__hidePreloader();
}
