import React, { useState } from "react";

export default function AccountLinkingFlow({ session }) {
  const [status, setStatus] = useState("pending");

  const completeFlow = async () => {
    await fetch(
      `${import.meta.env.VITE_API_BASE_URL}/api/intents/${session.intentId}/complete`,
      { method: "POST" }
    );
    setStatus("completed");
  };

  return (
    <div>
      <h2>Account Linking for {session.customerId}</h2>
      <p>Status: {status}</p>
      {status === "pending" && (
        <button onClick={completeFlow}>Complete Account Linking</button>
      )}
      {status === "completed" && <p>✅ Account linked successfully!</p>}
    </div>
  );
}
