import React from "react";
import { createRoot } from "react-dom/client";
import { installStorage } from "./storage.js";
import AuthGate from "./AuthGate.jsx";
import App from "./App.jsx";

// Giv appen en Firestore-backed window.storage FØR den renderes.
installStorage();

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthGate>
      {({ email, onSignOut }) => <App authEmail={email} onSignOut={onSignOut} />}
    </AuthGate>
  </React.StrictMode>
);
