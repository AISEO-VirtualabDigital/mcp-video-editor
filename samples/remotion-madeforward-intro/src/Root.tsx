import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const NAVY = "#092742";
const OFFWHITE = "#FEFFFA";
const LIME = "#D7E600";
const STEEL = "#4C6378";
const CARD = "#0D2E4C";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const fade = (frame: number, start: number, end: number) =>
  interpolate(frame, [start, end], [0, 1], clamp);

const sceneOpacity = (frame: number, start: number, end: number) =>
  interpolate(
    frame,
    [start, start + 18, end - 18, end],
    [0, 1, 1, 0],
    clamp,
  );

const LogoMark: React.FC<{frame: number; fps: number; compact?: boolean}> = ({
  frame,
  fps,
  compact = false,
}) => {
  const draw = interpolate(frame, [4, 58], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const arrow = interpolate(frame, [38, 78], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const pop = spring({
    frame: Math.max(0, frame - 62),
    fps,
    config: {damping: 13, stiffness: 110, mass: 0.8},
  });
  const scale = compact ? 0.72 : 0.92 + pop * 0.08;

  return (
    <svg
      width={560}
      height={390}
      viewBox="0 0 560 390"
      style={{
        overflow: "visible",
        transform: `scale(${scale})`,
        filter: "drop-shadow(0 24px 45px rgba(0,0,0,0.28))",
      }}
    >
      {/* Navy under-stroke creates the sliced negative-space gap. */}
      <path
        d="M48 318 L512 112"
        fill="none"
        stroke={NAVY}
        strokeWidth="58"
        strokeLinecap="round"
        strokeDasharray="510"
        strokeDashoffset={510 * (1 - arrow)}
      />
      {/* M */}
      <path
        d="M82 330 V72 L224 238 L366 72 V330"
        fill="none"
        stroke={OFFWHITE}
        strokeWidth="54"
        strokeLinecap="square"
        strokeLinejoin="miter"
        strokeDasharray="1050"
        strokeDashoffset={1050 * (1 - draw)}
      />
      {/* Rising arrow slicing through the M */}
      <path
        d="M48 318 L512 112"
        fill="none"
        stroke={LIME}
        strokeWidth="25"
        strokeLinecap="round"
        strokeDasharray="510"
        strokeDashoffset={510 * (1 - arrow)}
      />
      <path
        d="M450 80 L524 112 L498 192"
        fill="none"
        stroke={LIME}
        strokeWidth="25"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={fade(frame, 58, 74)}
        
      />
    </svg>
  );
};

const Wordmark: React.FC<{frame: number; small?: boolean}> = ({
  frame,
  small = false,
}) => {
  const y = interpolate(frame, [42, 72], [34, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div
      style={{
        opacity: fade(frame, 42, 68),
        transform: `translateY(${y}px)`,
        fontSize: small ? 76 : 104,
        lineHeight: 1,
        fontWeight: 900,
        letterSpacing: -4,
        color: OFFWHITE,
        whiteSpace: "nowrap",
      }}
    >
      MadeForward<span style={{color: LIME}}>Co</span>
    </div>
  );
};

const Motto: React.FC<{frame: number}> = ({frame}) => {
  const words = ["We", "Build", "What", "Makes", "Business", "Move", "Forward"];
  return (
    <div
      style={{
        display: "flex",
        gap: 22,
        justifyContent: "center",
        flexWrap: "wrap",
        maxWidth: 1500,
        fontSize: 82,
        lineHeight: 1.08,
        fontWeight: 900,
        letterSpacing: -2.5,
        color: OFFWHITE,
        textAlign: "center",
      }}
    >
      {words.map((word, i) => {
        const local = frame - (100 + i * 8);
        const p = spring({
          frame: Math.max(0, local),
          fps: 30,
          config: {damping: 15, stiffness: 130},
        });
        return (
          <span
            key={word}
            style={{
              display: "inline-block",
              opacity: fade(frame, 100 + i * 8, 114 + i * 8),
              transform: `translateY(${(1 - p) * 58}px) scale(${0.88 + p * 0.12})`,
              color: word === "Move" || word === "Forward" ? LIME : OFFWHITE,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

const Services: React.FC<{frame: number}> = ({frame}) => {
  const services = [
    ["Local SEO", "Get found first"],
    ["Websites", "Built to convert"],
    ["Automation", "Less manual work"],
    ["Virtual Assistants", "More done daily"],
  ];
  return (
    <div style={{width: 1500}}>
      <div
        style={{
          opacity: fade(frame, 176, 194),
          transform: `translateY(${interpolate(frame, [176, 200], [30, 0], clamp)}px)`,
          color: LIME,
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: 8,
          textAlign: "center",
          marginBottom: 34,
        }}
      >
        WHAT WE BUILD
      </div>
      <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28}}>
        {services.map(([title, sub], i) => {
          const start = 186 + i * 8;
          const p = spring({
            frame: Math.max(0, frame - start),
            fps: 30,
            config: {damping: 16, stiffness: 120},
          });
          return (
            <div
              key={title}
              style={{
                opacity: fade(frame, start, start + 16),
                transform: `translateY(${(1 - p) * 70}px) scale(${0.94 + p * 0.06})`,
                background: `linear-gradient(135deg, ${CARD}, rgba(13,46,76,0.72))`,
                border: "2px solid rgba(215,230,0,0.34)",
                borderRadius: 30,
                padding: "38px 44px",
                boxShadow: "0 24px 60px rgba(0,0,0,0.22)",
              }}
            >
              <div style={{display: "flex", alignItems: "center", gap: 22}}>
                <div
                  style={{
                    width: 22,
                    height: 22,
                    background: LIME,
                    transform: "rotate(45deg)",
                    flex: "0 0 auto",
                  }}
                />
                <div style={{fontSize: 58, fontWeight: 900, letterSpacing: -1.5}}>
                  {title}
                </div>
              </div>
              <div style={{fontSize: 34, color: "#B9C8D6", margin: "14px 0 0 44px"}}>
                {sub}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Niches: React.FC<{frame: number}> = ({frame}) => {
  const niches = ["HVAC", "PLUMBING", "PEST CONTROL", "ROOFING"];
  const tickerX = interpolate(frame, [274, 372], [45, -45], clamp);
  return (
    <div style={{width: 1640, textAlign: "center"}}>
      <div
        style={{
          opacity: fade(frame, 278, 296),
          color: LIME,
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: 8,
          marginBottom: 30,
        }}
      >
        BUILT FOR HOME-SERVICE COMPANIES
      </div>
      <div
        style={{
          overflow: "hidden",
          borderTop: "2px solid rgba(254,255,250,0.18)",
          borderBottom: "2px solid rgba(254,255,250,0.18)",
          padding: "34px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 34,
            transform: `translateX(${tickerX}px)`,
            whiteSpace: "nowrap",
          }}
        >
          {niches.map((niche, i) => (
            <React.Fragment key={niche}>
              <span
                style={{
                  fontSize: 60,
                  fontWeight: 950,
                  letterSpacing: -2,
                  color: i % 2 ? LIME : OFFWHITE,
                  opacity: fade(frame, 286 + i * 8, 302 + i * 8),
                }}
              >
                {niche}
              </span>
              {i < niches.length - 1 ? (
                <span style={{fontSize: 54, color: STEEL}}>◆</span>
              ) : null}
            </React.Fragment>
          ))}
        </div>
      </div>
      <div
        style={{
          opacity: fade(frame, 324, 344),
          transform: `translateY(${interpolate(frame, [324, 350], [28, 0], clamp)}px)`,
          fontSize: 54,
          fontWeight: 750,
          color: "#D8E4EE",
          marginTop: 42,
        }}
      >
        More calls. More bookings. More forward motion.
      </div>
    </div>
  );
};

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const glowX = interpolate(frame, [0, durationInFrames], [18, 82], clamp);
  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 100], clamp);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${glowX}% 18%, rgba(215,230,0,0.20), transparent 34%), linear-gradient(135deg, #061A2D 0%, ${NAVY} 52%, #0D3558 100%)`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "100% 100%",
        color: OFFWHITE,
        fontFamily: "Arial, Helvetica, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* dotted blueprint grid */}
      <AbsoluteFill
        style={{
          opacity: 0.16,
          backgroundImage:
            "radial-gradient(circle, rgba(254,255,250,0.75) 2px, transparent 2.5px)",
          backgroundSize: "54px 54px",
          transform: `translateY(${interpolate(frame, [0, 450], [0, -54], clamp)}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 760,
          height: 760,
          borderRadius: "50%",
          border: "2px solid rgba(215,230,0,0.16)",
          right: -250,
          top: -300,
          transform: `scale(${1 + Math.sin(frame / 42) * 0.025})`,
        }}
      />

      {/* Scene 1: logo + wordmark */}
      <AbsoluteFill
        style={{
          opacity: sceneOpacity(frame, 0, 104),
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
        }}
      >
        <LogoMark frame={frame} fps={fps} />
        <Wordmark frame={frame} />
      </AbsoluteFill>

      {/* Scene 2: motto */}
      <AbsoluteFill
        style={{
          opacity: sceneOpacity(frame, 92, 184),
          alignItems: "center",
          justifyContent: "center",
          padding: "0 170px",
        }}
      >
        <div
          style={{
            color: LIME,
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 9,
            marginBottom: 42,
            opacity: fade(frame, 96, 112),
          }}
        >
          MADEFORWARDCO
        </div>
        <Motto frame={frame} />
        <div
          style={{
            width: interpolate(frame, [148, 176], [0, 520], clamp),
            height: 10,
            borderRadius: 99,
            background: LIME,
            marginTop: 54,
          }}
        />
      </AbsoluteFill>

      {/* Scene 3: services */}
      <AbsoluteFill
        style={{
          opacity: sceneOpacity(frame, 174, 284),
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Services frame={frame} />
      </AbsoluteFill>

      {/* Scene 4: niches */}
      <AbsoluteFill
        style={{
          opacity: sceneOpacity(frame, 274, 374),
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Niches frame={frame} />
      </AbsoluteFill>

      {/* Scene 5: closing lockup */}
      <AbsoluteFill
        style={{
          opacity: fade(frame, 374, 390),
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          transform: `scale(${interpolate(frame, [376, 450], [0.96, 1], clamp)})`,
        }}
      >
        <LogoMark frame={frame - 318} fps={fps} compact />
        <Wordmark frame={frame - 318} small />
        <div
          style={{
            opacity: fade(frame, 390, 410),
            fontSize: 42,
            fontWeight: 750,
            color: "#D8E4EE",
            marginTop: 28,
          }}
        >
          We Build What Makes Business Move Forward
        </div>
      </AbsoluteFill>

      {/* progress */}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 10,
          width: `${progress}%`,
          background: LIME,
          boxShadow: "0 0 24px rgba(215,230,0,0.65)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <Composition
    id="MadeForwardIntro"
    component={Intro}
    durationInFrames={450}
    fps={30}
    width={1920}
    height={1080}
  />
);
