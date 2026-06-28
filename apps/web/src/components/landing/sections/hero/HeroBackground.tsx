export function HeroBackground() {
  return (
    <>
      <style>
        {`
          @keyframes mesh-drift {
            0% {
              transform: translate(0, 0) rotate(0deg);
            }
            50% {
              transform: translate(30px, -30px) rotate(180deg);
            }
            100% {
              transform: translate(0, 0) rotate(360deg);
            }
          }
        `}
      </style>
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="absolute w-[700px] h-[700px] rounded-full"
          style={{
            top: "-150px",
            left: "-100px",
            background: "radial-gradient(circle, oklch(0.65 0.22 32 / 0.12) 0%, transparent 70%)",
            animation: "mesh-drift 14s ease-in-out infinite",
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full"
          style={{
            bottom: "-80px",
            right: "10%",
            background: "radial-gradient(circle, oklch(0.65 0.22 32 / 0.08) 0%, transparent 70%)",
            animation: "mesh-drift 18s ease-in-out infinite reverse",
          }}
        />
      </div>
    </>
  );
}