import React from "react";

export default function BrandingProvider({ branding, children }) {
  const style = {
    backgroundColor: branding?.theme?.backgroundColor || "#fff",
    color: branding?.theme?.textColor || "#000",
    fontFamily: branding?.theme?.fontFamily || "sans-serif",
    minHeight: "100vh",
    padding: "2rem",
  };

  return (
    <div style={style}>
      {branding?.logo && (
        <img
          src={branding.logo}
          alt="logo"
          style={{ height: 40, marginBottom: "1rem" }}
        />
      )}
      {children}
    </div>
  );
}
