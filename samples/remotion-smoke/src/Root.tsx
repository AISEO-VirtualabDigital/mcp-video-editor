import React from "react";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const Smoke: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 12}});
  const bar = interpolate(frame, [0, 90], [0, 100], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#092742",
        color: "#FEFFFA",
        fontFamily: "sans-serif",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontSize: 110,
          fontWeight: 800,
          transform: `scale(${pop})`,
        }}
      >
        MCP Video Editor
      </div>
      <div style={{fontSize: 48, color: "#D7E600", marginTop: 24}}>
        render_project smoke test
      </div>
      <div
        style={{
          width: 900,
          height: 18,
          backgroundColor: "#23405C",
          marginTop: 64,
          borderRadius: 9,
        }}
      >
        <div
          style={{
            width: `${bar}%`,
            height: "100%",
            backgroundColor: "#D7E600",
            borderRadius: 9,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <Composition
    id="Smoke"
    component={Smoke}
    durationInFrames={90}
    fps={30}
    width={1920}
    height={1080}
  />
);
