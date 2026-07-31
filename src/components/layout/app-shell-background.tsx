type AppShellBackgroundProps = {
  variant?: "dashboard" | "admin";
};

export function AppShellBackground({ variant = "dashboard" }: AppShellBackgroundProps) {
  const isAdmin = variant === "admin";

  const blueprintOpacity = isAdmin ? 0 : 0.28;
  const photoImage = isAdmin ? "/images/carport-hero.png" : "/images/carport-modern.png";

  const photoStyle = isAdmin
    ? {
        backgroundImage: `url(${photoImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center center",
        backgroundRepeat: "no-repeat",
        opacity: 0.48,
      }
    : {
        backgroundImage: `url(${photoImage})`,
        backgroundSize: "cover",
        backgroundPosition: "right bottom",
        opacity: 0.2,
      };

  const overlayStyle = isAdmin
    ? {
        background:
          "linear-gradient(180deg, rgba(8, 10, 14, 0.42) 0%, rgba(8, 10, 14, 0.55) 100%)",
      }
    : {
        background:
          "linear-gradient(to bottom right, rgba(12, 15, 18, 0.82), rgba(12, 15, 18, 0.72), rgba(12, 15, 18, 0.88))",
      };

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0${isAdmin ? " backoffice-app-background" : ""}`}
      style={isAdmin ? { backgroundColor: "#0c0f12" } : undefined}
      aria-hidden
    >
      {!isAdmin ? (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url(/images/blueprint-texture.png)",
            opacity: blueprintOpacity,
          }}
        />
      ) : null}

      <div
        className={`absolute inset-0${isAdmin ? "" : " mix-blend-screen"}`}
        style={photoStyle}
      />

      <div className="absolute inset-0" style={overlayStyle} />

      {!isAdmin ? (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_-8%,rgba(224,107,46,0.18),transparent_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_40%_at_100%_100%,rgba(224,107,46,0.08),transparent_65%)]" />
          <div
            className="absolute inset-0 opacity-[0.32]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(ellipse 85% 75% at 50% 0%, black, transparent 82%)",
              WebkitMaskImage: "radial-gradient(ellipse 85% 75% at 50% 0%, black, transparent 82%)",
            }}
          />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_50%,rgba(249,115,22,0.1),transparent_70%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_15%_20%,rgba(168,85,247,0.08),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_35%_at_85%_80%,rgba(34,197,94,0.06),transparent_55%)]" />
        </>
      )}
    </div>
  );
}
