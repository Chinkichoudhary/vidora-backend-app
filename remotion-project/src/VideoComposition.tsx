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
import { sceneExtras, sceneFrames } from "./timing";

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

const renderScene = (scene: any, span: number): React.ReactNode => {
  if (scene.style === "whiteboard" && SCENE_DURATIONS[scene.type]) {
    return <WhiteboardScene scene={scene} span={span} />;
  }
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
          const total = sceneFrames(scene, duration);
          const { intro, voice } = sceneExtras(scene);
          const rendered = renderScene(scene, total - intro);
          if (!rendered) return null;

          return (
            <Series.Sequence key={index} durationInFrames={total}>
              {/* the slide's letters start after the cartoon has appeared */}
              <Sequence from={intro}>
                <AbsoluteFill>{rendered}</AbsoluteFill>
              </Sequence>

              {/* cartoon / character appears first */}
              <SceneOverlay scene={scene} />

              {/* voice starts after the letters are on screen */}
              {scene.audio_file && (
                <Sequence from={intro + voice}>
                  <Audio src={staticFile(`audio/${scene.audio_file}`)} />
                </Sequence>
              )}

              {scene.style !== "whiteboard" && (
                <PresenterBar topic={topic} totalScenes={totalScenes} currentScene={index} />
              )}
              <SceneTransition />
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};