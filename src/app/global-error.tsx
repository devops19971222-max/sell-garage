"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          padding: "1.5rem",
          fontFamily: "system-ui, sans-serif",
          background: "#0c0f12",
          color: "#e8e4da",
          textAlign: "center",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Something went wrong</h2>
        <p style={{ margin: 0, maxWidth: "28rem", opacity: 0.75, fontSize: "0.875rem" }}>
          {error.message || "An unexpected error occurred."}
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            border: "none",
            borderRadius: "0.5rem",
            padding: "0.625rem 1.25rem",
            background: "#d4622a",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
