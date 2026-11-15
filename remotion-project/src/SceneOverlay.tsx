import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Character } from "./Characters";

const SIDE = 40;
const TOP = 30;
const BOTTOM = 72; // keeps clear of the presenter bar

const layout = (pos: string): React.CSSProperties => {
  const base: React.CSSProperties = {
    display: "flex",
    padding: `${TOP}px ${SIDE}px ${BOTTOM}px ${SIDE}px`,
    pointerEvents: "none",
  };
  switch (pos) {
    case "left":
      return { ...base, justifyContent: "flex-start", alignItems: "center" };
    case "top-right":
      return { ...base, justifyContent: "flex-end", alignItems: "flex-start" };
    case "bottom-right":
      return { ...base, justifyContent: "flex-end", alignItems: "flex-end" };
    case "bottom-left":
      return { ...base, justifyContent: "flex-start", alignItems: "flex-end" };
    default:
      return { ...base, justifyContent: "flex-end", alignItems: "center" };
  }
};

export const SceneOverlay: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const hasImage = !!scene.image_file;
  const hasChar = !!scene.character;
  if (!hasImage && !hasChar) return null;

  const pop = spring({
    frame: frame - 2,
    fps,
    config: { damping: 9, stiffness: 120, mass: 0.7 },
  });
  const fade = interpolate(frame, [2, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // wipe-in so the picture looks like it is being drawn
  const reveal = interpolate(frame, [2, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const imgW = ((scene.image_size || 26) / 100) * width;
  const charW = ((scene.char_size || 18) / 100) * width;

  return (
    <>
      {hasImage && (
        <AbsoluteFill style={layout(scene.image_pos || "top-right")}>
          <div
            style={{
              width: imgW,
              opacity: fade,
              transform: `rotate(${-2 - (1 - pop) * 6}deg) scale(${0.7 + 0.3 * pop})`,
              background: "#ffffff",
              padding: 10,
              borderRadius: 22,
              border: "3px solid #1e1b4b",
              boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
              clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`,
            }}
          >
            <Img
              src={staticFile(`media/${scene.image_file}`)}
              style={{
                width: "100%",
                aspectRatio: "4 / 3",
                objectFit: "contain",
                display: "block",
                borderRadius: 12,
              }}
            />
          </div>
        </AbsoluteFill>
      )}
      {hasChar && (
        <AbsoluteFill style={layout(scene.char_pos || "bottom-right")}>
          <div
            style={{
              width: charW,
              height: charW * 1.2,
              opacity: fade,
              transform: `translateY(${(1 - pop) * 60}px) scale(${0.8 + 0.2 * pop})`,
              transformOrigin: "bottom center",
            }}
          >
            <Character name={scene.character} />
          </div>
        </AbsoluteFill>
      )}
    </>
  );
};