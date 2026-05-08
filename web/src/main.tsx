import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { startMockServiceWorker } from "./mocks/browser";
import "./styles/index.css";

async function bootstrap() {
  await startMockServiceWorker();
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

bootstrap().catch((err) => {
  console.error("Bootstrap failed:", err);
});
