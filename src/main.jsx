import React from "react";
import { createRoot } from "react-dom/client";
import { installStorage } from "./storage.js";
import AuthGate from "./AuthGate.jsx";
import App from "./App.jsx";
import PublicScreen from "./PublicScreen.jsx";

// Giv appen en Firestore-backed window.storage FØR den renderes.
installStorage();

// Login-fri storskærms-visning: ?skaerm=<pinkode>
const screenPin = new URLSearchParams(window.location.search).get("skaerm");

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {screenPin ? (
      <PublicScreen pin={screenPin} />
    ) : (
      <AuthGate>
        {({ email, onSignOut }) => <App authEmail={email} onSignOut={onSignOut} />}
      </AuthGate>
    )}
  </React.StrictMode>
);
