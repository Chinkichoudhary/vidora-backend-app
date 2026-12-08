import { Series, Sequence, AbsoluteFill, Audio, staticFile } from "remotion";
import React from "react";
import { TitleIntro } from "./TitleIntro";
import { DefinitionScene } from "./DefinitionScene";
import { BulletScene } from "./BulletScene";
import { ComparisonScene } from "./ComparisonScene";
import { DiagramScene } from "./DiagramScene";
import { TimelineScene } from "./TimelineScene";
import { StatsScene } from "./StatsScene";
import { IconGridScene } from "./IconGridScene";
import { QuoteScene } from "./QuoteScene";
import { OutroScene } from "./OutroScene";
import { PresenterBar } from "./PresenterBar";
import { SceneTransition } from "./SceneTransition";
import { SceneOverlay } from "./SceneOverlay";
import { WhiteboardScene } from "./WhiteboardScene";
import { Captions } from "./Captions";
import { sceneExtras, sceneFrames, reservedSides, captionReserve, hasCaption } from "./timing";

const W = 1280;
const H = 720;

const SCENE_DURATIONS: Record<string, number> = {
  TitleIntro: 150,
  DefinitionScene: 180,
  BulletScene: 210,
  ComparisonScene: 270,
  DiagramScene: 270,
  TimelineScene: 270,
  StatsScene: 210,
  IconGridScene: 240,
  QuoteScene: 180,
  OutroScene: 210,
};

const renderClassic = (scene: any): React.ReactNode => {
  switch (scene.type) {
    case "TitleIntro":
      return <TitleIntro topic={scene.topic} />;
    case "DefinitionScene":
      return <DefinitionScene term={scene.term} explanation={scene.explanation} />;
    case "BulletScene":
      return <BulletScene heading={scene.heading} points={scene.points} />;
    case "ComparisonScene":
      return (
        <ComparisonScene
          heading={scene.heading}
          leftTitle={scene.leftTitle}
          leftPoints={scene.leftPoints}
          rightTitle={scene.rightTitle}
          rightPoints={scene.rightPoints}
        />
      );
    case "DiagramScene":
      return <DiagramScene heading={scene.heading} steps={scene.steps} />;
    case "TimelineScene":
      return <TimelineScene heading={scene.heading} events={scene.events} />;
    case "StatsScene":
      return (
        <StatsScene
          label={scene.label}
          number={scene.number}
          suffix={scene.suffix}
          description={scene.description}
        />
      );
    case "IconGridScene":
      return (
        <IconGridScene
          heading={scene.heading}
          description={scene.description}
          iconNames={scene.iconNames}
        />
      );
    case "QuoteScene":
      return <QuoteScene quote={scene.quote} attribution={scene.attribution} />;
    case "OutroScene":
      return <OutroScene summary={scene.summary} ctaText={scene.ctaText} />;
    default:
      return null;
  }
};

// Shrinks a classic slide into the free area beside a picture / character
// and above the captions
const FitBeside: React.FC<{
  left: number;
  right: number;
  bottom: number;
  children: React.ReactNode;
}> = ({ left, right, bottom, children }) => {
  if (!left && !right && !bottom) return <AbsoluteFill>{children}</AbsoluteFill>;
  const availW = W - left - right;
  const availH = H - bottom;
  const s = Math.max(0.5, Math.min(1, availW / W, availH / H));
  const x = left + (availW - W * s) / 2;
  const y = (availH - H * s) / 2;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          transform: `translate(${x}px, ${y}px) scale(${s})`,
          transformOrigin: "0 0",
        }}
      >
        <AbsoluteFill>{children}</AbsoluteFill>
      </div>
    </AbsoluteFill>
  );
};

const getTopic = (scenes: any[]): string => {
  const titleScene = scenes.find((s) => s.type === "TitleIntro");
  return titleScene ? titleScene.topic : "Educational Video";
};

export const VideoComposition: React.FC<{ scenes: any[] }> = ({ scenes }) => {
  const topic = getTopic(scenes);
  const totalScenes = scenes.length;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <Series>
        {scenes.map((scene, index) => {
          const duration = SCENE_DURATIONS[scene.type] || 150;
          if (!SCENE_DURATIONS[scene.type]) return null;

          const total = sceneFrames(scene, duration);
          const { intro, voice } = sceneExtras(scene);
          const { left, right } = reservedSides(scene, W);
          const bottom = captionReserve(scene);
          const showCaption = hasCaption(scene);
          const isWhiteboard = scene.style === "whiteboard";

          // captions start with the voice (or with the text on silent slides)
          const startAt = scene.audio_file ? intro + voice : intro;
          const audioFrames =
            scene.audio_file && scene.audio_seconds ? Math.round(scene.audio_seconds * 30) : 0;
          const capSpan = Math.max(
            30,
            audioFrames ? Math.min(audioFrames, total - startAt) : total - startAt - 12
          );

          const content = isWhiteboard ? (
            <AbsoluteFill>
              <WhiteboardScene
                scene={scene}
                span={total - intro}
                padL={left}
                padR={right}
                padB={bottom}
              />
            </AbsoluteFill>
          ) : (
            <FitBeside left={left} right={right} bottom={bottom}>
              {renderClassic(scene)}
            </FitBeside>
          );

          return (
            <Series.Sequence key={index} durationInFrames={total}>
              {/* the slide's letters start after the cartoon has appeared */}
              <Sequence from={intro}>{content}</Sequence>

              {/* cartoon / character appears first */}
              <SceneOverlay scene={scene} />

              {/* voice starts after the letters are on screen */}
              {scene.audio_file && (
                <Sequence from={intro + voice}>
                  <Audio src={staticFile(`audio/${scene.audio_file}`)} />
                </Sequence>
              )}

              {!isWhiteboard && (
                <PresenterBar topic={topic} totalScenes={totalScenes} currentScene={index} />
              )}

              {/* captions sit on top of everything else */}
              {showCaption && (
                <Sequence from={startAt}>
                  <Captions text={String(scene.caption)} span={capSpan} />
                </Sequence>
              )}

              <SceneTransition />
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};