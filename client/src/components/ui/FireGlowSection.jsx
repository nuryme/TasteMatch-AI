import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const MotionDiv = motion.div;

/** Section wrapper with a subtle fiery glow that slowly trails the cursor. */
export default function FireGlowSection({ className = "", children }) {
  const prefersReducedMotion = useReducedMotion();
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const x = useSpring(mx, { stiffness: 25, damping: 30 });
  const y = useSpring(my, { stiffness: 25, damping: 30 });

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
  }

  return (
    <section
      onMouseMove={prefersReducedMotion ? undefined : handleMouseMove}
      className={`relative isolate overflow-hidden ${className}`}
    >
      {!prefersReducedMotion && (
        <>
          <MotionDiv
            aria-hidden="true"
            style={{ x, y }}
            className="pointer-events-none absolute -z-10 -ml-56 -mt-56 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(242,140,50,0.1)_0%,rgba(190,70,20,0.05)_45%,transparent_70%)] blur-2xl"
          />
          <MotionDiv
            aria-hidden="true"
            style={{ x, y }}
            className="pointer-events-none absolute -z-10 -ml-20 -mt-20 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(255,180,80,0.14)_0%,rgba(220,90,30,0.07)_50%,transparent_75%)] blur-xl"
          />
        </>
      )}
      {children}
    </section>
  );
}
