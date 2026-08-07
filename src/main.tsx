import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "@/styles/index.css";
import { migrateLocalStorageToServer } from "@/lib/migrate-local";
import { CreatePage } from "@/pages/CreatePage";
import { InboxPage } from "@/pages/InboxPage";
import { LandingPage } from "@/pages/LandingPage";
import { SendPage } from "@/pages/SendPage";

function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    migrateLocalStorageToServer().finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm text-[oklch(0.52_0.03_280)]">
        Loading…
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/create" element={<CreatePage />} />
        <Route path="/v/:slug" element={<SendPage />} />
        <Route path="/inbox/:slug" element={<InboxPage />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
