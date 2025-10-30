import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { errorHandler } from "./lib/errorHandler";
import "./index.css";

// Subscribe to global errors
errorHandler.onError((error) => {
  console.log('Global error logged:', error);
  // Could send to analytics or monitoring service
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
