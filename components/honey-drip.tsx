"use client";

import { motion, useReducedMotion } from "motion/react";
import { dur, ease } from "@/lib/motion";

export function HoneyDrip() {
  const reduced = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className="drip"
      initial={{ scaleY: 0 }}
      whileInView={{ scaleY: 1 }}
      viewport={{ once: true }}
      transition={{ duration: reduced ? 0 : dur.slow, ease: ease.out }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 720 48"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0 0H720V10Q704 9 690 14C667 21 674 5 640 8S626 36 612 36S614 11 592 11S582 23 572 23S573 8 555 8Q500 5 481 12T428 12C403 4 397 10 395 22S381 34 380 20S368 7 350 9Q325 14 297 10C270 6 281 46 265 46S269 10 246 10S237 21 226 21S227 7 209 8Q176 15 142 10T94 11C74 14 83 32 71 32S74 8 53 8Q27 13 0 10Z" />
      </svg>
    </motion.div>
  );
}
