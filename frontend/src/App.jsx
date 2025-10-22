import React, { useEffect, useState } from "react";
import AccountLinkingFlow from "./components/AccountLinkingFlow";
import BrandingProvider from "./components/BrandingProvider";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
// const API_BASE = import.meta.env.VITE_API_BASE_URL || "https://8239034ef5b0.ngrok-free.app";


export default function App() {
  const [branding, setBranding] = useState(null);
  const [session, setSession] = useState(null);
  const token = new URLSearchParams(window.location.search).get("sessionToken");
// const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzZXNzaW9uSWQiOiJkMjY1MjQ3NC05OTc5LTRjMWUtOTcxOS1iMjYzY2NhNTRiZmMiLCJwYXJ0bmVySWQiOiIxMTExMTExMS0xMTExLTExMTEtMTExMS0xMTExMTExMTExMTEiLCJpbnRlbnRJZCI6IjIzMTBhOTU3LTMxZGUtNDliYy05OGI3LTcyNWM4N2JlZWVkMSIsImlhdCI6MTc2MTA1NTc5OCwiZXhwIjoxNzYxMDU2Mzk4fQ.Fm4qk30pX4UfFkyO4zEvc1vt6HRmUgixrMn7Rp-xgMM"
    
  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE}/api/session/${token}`)
      .then((r) => r.json())
      .then((data) => {
        setBranding(data.brand);
        setSession(data.session);
      });
  }, [token]);

  if (!token) return <div>Missing session token.</div>;
  if (!session) return <div>Loading session...</div>;

  return (
    <BrandingProvider branding={branding}>
      <AccountLinkingFlow session={session} />
    </BrandingProvider>
  );
}
