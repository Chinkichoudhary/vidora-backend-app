import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { captionChunks } from "./timing";

export const Captions: React.FC<{ text: string; span: number }> = ({ text, span }) => {
  const frame = useCurrentFrame();
  const chunks = captionChunks(text);
  if (chunks.length === 0 || frame >= span) return null;

  const totalChars = chunks.reduce((n, c) => n + c.length, 0) || 1;
  let acc = 0;
  let idx = chunks.length - 1;
  let chunkStart = 0;
  for (let i = 0; i < chunks.length; i++) {
    const len = (chunks[i].length / totalChars) * span;
    if (frame < acc + len) {
      idx = i;
      chunkStart = acc;
      break;
    }
    acc += len;
    if (i === chunks.length - 1) chunkStart = acc - len;
  }

  const fade = interpolate(frame - chunkStart, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 58,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity: fade,
          background: "rgba(0,0,0,0.78)",
          color: "#ffffff",
          fontFamily: "sans-serif",
          fontWeight: 700,
          fontSize: 28,
          lineHeight: 1.3,
          padding: "8px 22px",
          borderRadius: 12,
          maxWidth: 1040,
          textAlign: "center",
        }}
      >
        {chunks[idx]}
      </div>
    </AbsoluteFill>
  );
};