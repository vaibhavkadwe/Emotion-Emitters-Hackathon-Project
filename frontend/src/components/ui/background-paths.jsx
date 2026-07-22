import { motion } from "framer-motion";
import { Button } from "./button";
import { useNavigate } from "react-router-dom";

function FloatingPaths({ position }) {
  const paths = Array.from({ length: 36 }, (_, i) => ({
    id: i,
    d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${
      380 - i * 5 * position
    } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${
      152 - i * 5 * position
    } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${
      684 - i * 5 * position
    } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
    width: 0.5 + i * 0.03,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg
        className="w-full h-full text-white"
        viewBox="0 0 696 316"
        fill="none"
      >
        <title>Background Paths</title>
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeWidth={path.width}
            strokeOpacity={0.08 + path.id * 0.02}
            initial={{ pathLength: 0.3, opacity: 0.6 }}
            animate={{
              pathLength: 1,
              opacity: [0.3, 0.6, 0.3],
              pathOffset: [0, 1, 0],
            }}
            transition={{
              duration: 20 + Math.random() * 10,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          />
        ))}
      </svg>
    </div>
  );
}

export function BackgroundPaths({ title = "Path Sentinel" }) {
  const words = title.split(" ");
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-neutral-950">
      {/* Animated background paths */}
      <div className="absolute inset-0">
        <FloatingPaths position={1} />
        <FloatingPaths position={-1} />
      </div>

      {/* Purple radial glow behind content */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(134,59,255,0.18) 0%, transparent 70%)",
        }}
      />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center text-center px-4">

        {/* Logo */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0, y: -20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.8, type: "spring", stiffness: 120, damping: 20 }}
          className="mb-8"
        >
          <div
            className="relative w-24 h-24 flex items-center justify-center rounded-3xl"
            style={{
              background:
                "linear-gradient(135deg, rgba(134,59,255,0.25) 0%, rgba(71,191,255,0.15) 100%)",
              boxShadow:
                "0 0 60px rgba(134,59,255,0.4), 0 0 120px rgba(134,59,255,0.15), inset 0 1px 0 rgba(255,255,255,0.1)",
              border: "1px solid rgba(134,59,255,0.35)",
            }}
          >
            {/* Inner glow ring */}
            <div
              className="absolute inset-1 rounded-2xl"
              style={{
                background:
                  "linear-gradient(135deg, rgba(134,59,255,0.12) 0%, rgba(71,191,255,0.08) 100%)",
              }}
            />
            {/* Favicon SVG logo */}
            <img
              src="/favicon.svg"
              alt="PathSentinel Logo"
              className="relative w-12 h-12"
              style={{ filter: "drop-shadow(0 0 12px rgba(134,59,255,0.8))" }}
            />
          </div>
        </motion.div>

        {/* Brand name — letter-by-letter animation */}
        <h1 className="font-bold tracking-tighter mb-3 leading-none">
          {"PATH SENTINEL".split(" ").map((word, wordIndex) => (
            <span key={wordIndex} className="inline-block mr-4 last:mr-0">
              {word.split("").map((letter, letterIndex) => (
                <motion.span
                  key={`${wordIndex}-${letterIndex}`}
                  initial={{ y: 80, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 0.3 + wordIndex * 0.12 + letterIndex * 0.04,
                    type: "spring",
                    stiffness: 150,
                    damping: 25,
                  }}
                  className="inline-block text-transparent bg-clip-text"
                  style={{
                    backgroundImage:
                      wordIndex === 0
                        ? "linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.85) 100%)"
                        : "linear-gradient(135deg, #863bff 0%, #47bfff 100%)",
                    fontSize: "clamp(3rem, 9vw, 7rem)",
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </span>
          ))}
        </h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="text-base sm:text-lg mb-12 max-w-xl leading-relaxed"
          style={{ color: "rgba(255,255,255,0.45)" }}
        >
          AI-powered schedule risk intelligence for EPC projects —<br />
          flag delays before they compound.
        </motion.p>

        {/* CTA button */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 1.5, duration: 0.6 }}
        >
          <div
            className="inline-block group relative p-px rounded-2xl overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, rgba(134,59,255,0.7) 0%, rgba(71,191,255,0.5) 100%)",
              boxShadow: "0 0 30px rgba(134,59,255,0.25)",
            }}
          >
            <button
              onClick={() => navigate("/dashboard")}
              className="relative flex items-center gap-3 px-8 py-4 rounded-[calc(1rem-1px)] text-base font-semibold transition-all duration-300 group-hover:-translate-y-0.5"
              style={{
                background: "rgba(10,10,15,0.92)",
                color: "white",
                backdropFilter: "blur(12px)",
              }}
            >
              <span className="opacity-90 group-hover:opacity-100 transition-opacity">
                Launch Dashboard
              </span>
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="opacity-70 group-hover:opacity-100"
              >
                →
              </motion.span>
            </button>
          </div>
        </motion.div>

        {/* Bottom badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="mt-16 flex items-center gap-2 text-xs"
          style={{ color: "rgba(255,255,255,0.25)" }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: "#10B981" }}
          />
          <span>Live risk monitoring active</span>
          <span className="mx-2">·</span>
          <span>Powered by LLM risk analysis</span>
        </motion.div>
      </div>
    </div>
  );
}
