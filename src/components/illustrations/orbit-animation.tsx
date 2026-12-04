"use client";

import { motion } from "motion/react";

interface OrbitAnimationProps {
  className?: string;
  size?: number;
}

export function OrbitAnimation({ className, size = 400 }: OrbitAnimationProps) {
  const center = size / 2;
  const radius = size * 0.32; // Circle radius relative to size
  const dotSize = size * 0.035;
  const largeDotSize = size * 0.055;

  return (
    <div className={className}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        aria-hidden="true"
      >
        {/* Background dots pattern */}
        <defs>
          <pattern
            id="dots-pattern"
            x="0"
            y="0"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2" cy="2" r="1" fill="rgba(255,255,255,0.15)" />
          </pattern>
        </defs>
        <rect width={size} height={size} fill="url(#dots-pattern)" />

        {/* Orbit circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="1"
          fill="none"
        />

        {/* Orbiting lime dot (top) */}
        <motion.circle
          r={largeDotSize}
          fill="#C4F94E"
          filter="drop-shadow(0 0 8px rgba(196, 249, 78, 0.5))"
          animate={{
            cx: [
              center + radius * Math.cos(-Math.PI / 2),
              center + radius * Math.cos(0),
              center + radius * Math.cos(Math.PI / 2),
              center + radius * Math.cos(Math.PI),
              center + radius * Math.cos(-Math.PI / 2),
            ],
            cy: [
              center + radius * Math.sin(-Math.PI / 2),
              center + radius * Math.sin(0),
              center + radius * Math.sin(Math.PI / 2),
              center + radius * Math.sin(Math.PI),
              center + radius * Math.sin(-Math.PI / 2),
            ],
          }}
          transition={{
            duration: 8,
            ease: "linear",
            repeat: Infinity,
          }}
        />

        {/* Orbiting white dot (offset by half orbit) */}
        <motion.circle
          r={dotSize}
          fill="rgba(255,255,255,0.8)"
          animate={{
            cx: [
              center + radius * Math.cos(Math.PI / 2),
              center + radius * Math.cos(Math.PI),
              center + radius * Math.cos(-Math.PI / 2),
              center + radius * Math.cos(0),
              center + radius * Math.cos(Math.PI / 2),
            ],
            cy: [
              center + radius * Math.sin(Math.PI / 2),
              center + radius * Math.sin(Math.PI),
              center + radius * Math.sin(-Math.PI / 2),
              center + radius * Math.sin(0),
              center + radius * Math.sin(Math.PI / 2),
            ],
          }}
          transition={{
            duration: 8,
            ease: "linear",
            repeat: Infinity,
          }}
        />
      </svg>
    </div>
  );
}
