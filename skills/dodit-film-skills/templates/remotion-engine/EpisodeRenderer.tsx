import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ChapterInterludeCard,
  ChromeOverlay,
  CliffhangerBanner,
  ClosingOutroCard,
  FullIntroOverlay,
  SceneDiegeticOverlay,
} from "./ChromeOverlay";
import { HybridCinemaStage } from "./HybridCinemaStage";
import { resolveMoodPalette, resolveStylePack } from "./palettes";
import { SilhouetteActor } from "./SilhouetteRigs";
import { SubtitleOverlay } from "./SubtitleOverlay";
import { AspectMode, EpisodeSpec, MoodPalette, PartSpec, SceneSpec, StylePackId } from "./types";

export interface CustomEnvironmentRenderCtx {
  scene: SceneSpec;
  timeSec: number;
  progress: number;
  palette: MoodPalette;
  lightsOutFactor: number;
  parallaxOffsetX: number;
}

const SceneView: React.FC<{
  scene: SceneSpec;
  aspect: AspectMode;
  durationFrames: number;
  defaultStylePack?: StylePackId;
  customPalettes?: Record<string, MoodPalette>;
  renderEnvironmentBack?: (ctx: CustomEnvironmentRenderCtx) => React.ReactNode;
  renderEnvironmentFront?: (ctx: CustomEnvironmentRenderCtx) => React.ReactNode;
  sfxGain?: number;
  fadeIn?: boolean;
  fadeOut?: boolean;
}> = ({
  scene,
  aspect,
  durationFrames,
  defaultStylePack,
  customPalettes,
  renderEnvironmentBack,
  renderEnvironmentFront,
  sfxGain = 0.5,
  fadeIn = true,
  fadeOut = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const palette = resolveMoodPalette(scene.mood, customPalettes);
  const effectiveStylePack = scene.stylePack ?? defaultStylePack;
  const grade = resolveStylePack(effectiveStylePack);

  const outOpacity = fadeOut
    ? interpolate(frame, [Math.max(0, durationFrames - 12), durationFrames], [1, 0], {
        extrapolateLeft: "clamp",
      })
    : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.edge, opacity: outOpacity }}>
      <HybridCinemaStage
        aspect={aspect}
        palette={palette}
        stylePack={effectiveStylePack}
        camera={scene.camera}
        sceneDurationFrames={durationFrames}
        backdropImage={scene.backdropImage}
        backdropVideo={scene.backdropVideo}
        midLayerImage={scene.midLayerImage}
        backdropTintOpacity={scene.backdropTintOpacity}
        focusX={scene.focusX}
        foreground={scene.foreground}
        mistDensity={scene.mistDensity}
        rainIntensity={scene.rainIntensity}
        rainOnGlass={scene.rainOnGlass}
        particles={scene.particles}
        lampFlicker={scene.lampFlicker}
        swingingLamp={scene.swingingLamp}
        godRaysIntensity={scene.godRaysIntensity}
        flashlightSweep={scene.flashlightSweep}
        lightningIntensity={scene.lightningIntensity}
        heartbeatIntensity={scene.heartbeatIntensity}
        glitchAtSec={scene.glitchAtSec}
        lightsOutAtSec={scene.lightsOutAtSec}
        transitionType={scene.transitionType}
        fadeIn={fadeIn}
      >
        {({ timeSec, progress, palette: activePal, lightsOutFactor, parallaxOffsetX }) => (
          <>
            {renderEnvironmentBack &&
              renderEnvironmentBack({
                scene,
                timeSec,
                progress,
                palette: activePal,
                lightsOutFactor,
                parallaxOffsetX,
              })}
            {scene.actors?.map((actor) => (
              <SilhouetteActor
                key={actor.id}
                actor={actor}
                timeSec={timeSec}
                progress={progress}
                lightsOutFactor={lightsOutFactor}
              />
            ))}
            {renderEnvironmentFront &&
              renderEnvironmentFront({
                scene,
                timeSec,
                progress,
                palette: activePal,
                lightsOutFactor,
                parallaxOffsetX,
              })}
          </>
        )}
      </HybridCinemaStage>

      <SceneDiegeticOverlay
        aspect={aspect}
        overlay={scene.overlay}
        durationFrames={durationFrames}
        accentColor={activeAccent(grade.accentColor, palette.accent)}
      />

      {scene.sfxCues?.map((sfx, idx) => (
        <Sequence key={`${scene.id}-sfx-${idx}`} from={Math.max(0, Math.round(sfx.atSec * fps))}>
          <Audio src={staticFile(sfx.file)} volume={(sfx.volume ?? 0.55) * sfxGain} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

function activeAccent(styleAccent: string, paletteAccent?: string): string {
  return paletteAccent ?? styleAccent;
}

export interface PartRendererProps {
  episode: EpisodeSpec;
  part: PartSpec;
  aspect: AspectMode;
  standalone: boolean;
  customPalettes?: Record<string, MoodPalette>;
  renderEnvironmentBack?: (ctx: CustomEnvironmentRenderCtx) => React.ReactNode;
  renderEnvironmentFront?: (ctx: CustomEnvironmentRenderCtx) => React.ReactNode;
}

/**
 * Renders a single serialized Part (for 9:16 Shorts/TikTok/Reels or embedded inside FullEpisodeRenderer).
 * Automatically embeds `part.coverImageFile` on Frames 0-2 when standalone so profile grids show cover art.
 */
export const PartRenderer: React.FC<PartRendererProps> = ({
  episode,
  part,
  aspect,
  standalone,
  customPalettes,
  renderEnvironmentBack,
  renderEnvironmentFront,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeSec = frame / fps;
  const totalPartFrames = Math.max(1, Math.round(part.durationSec * fps));

  const rawTotalSec = part.scenes.reduce((sum, s) => sum + s.durationSec, 0) || 1;
  const timeScale = part.durationSec / rawTotalSec;

  let cursorFrame = 0;
  let activeSceneIdx = 0;
  const positionedScenes = part.scenes.map((scene, idx) => {
    const startFrame = cursorFrame;
    const isLast = idx === part.scenes.length - 1;
    const durFrames = isLast
      ? Math.max(1, totalPartFrames - startFrame)
      : Math.max(1, Math.round(scene.durationSec * timeScale * fps));
    cursorFrame += durFrames;
    if (frame >= startFrame && frame < startFrame + durFrames) {
      activeSceneIdx = idx;
    }
    return { scene, startFrame, durFrames };
  });

  const activeScene = positionedScenes[activeSceneIdx]?.scene;
  const effectiveStylePack = activeScene?.stylePack ?? episode.stylePack;
  const grade = resolveStylePack(effectiveStylePack);
  const sfxGain = episode.sfxGain ?? 0.5;
  const hasAutoCover = standalone && Boolean(part.coverImageFile);
  const subHeader = standalone
    ? `PART ${part.partNumber} / 3 · ${part.title}`
    : `${episode.regionLabel} · ${part.chapterLabel}`;

  const cliffFrames = Math.round(3.6 * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: "#040606" }}>
      {positionedScenes.map(({ scene, startFrame, durFrames }, idx) => (
        <Sequence key={scene.id} from={startFrame} durationInFrames={durFrames}>
          <SceneView
            scene={scene}
            aspect={aspect}
            durationFrames={durFrames}
            defaultStylePack={episode.stylePack}
            customPalettes={customPalettes}
            renderEnvironmentBack={renderEnvironmentBack}
            renderEnvironmentFront={renderEnvironmentFront}
            sfxGain={sfxGain}
            fadeIn={!(hasAutoCover && idx === 0)}
            fadeOut={idx === positionedScenes.length - 1}
          />
        </Sequence>
      ))}

      {part.ambientFile && (
        <Audio src={staticFile(part.ambientFile)} volume={0.18 * sfxGain} />
      )}
      {part.voiceoverFile && <Audio src={staticFile(part.voiceoverFile)} volume={1.0} />}

      <ChromeOverlay
        aspect={aspect}
        seriesTitle={episode.seriesTitle}
        subHeader={subHeader}
        watermark={episode.watermark}
        sceneIndex={activeSceneIdx}
        stylePack={effectiveStylePack}
        timecodeSec={currentTimeSec}
      />

      {standalone && part.cliffhangerText && totalPartFrames > cliffFrames && (
        <Sequence from={totalPartFrames - cliffFrames} durationInFrames={cliffFrames}>
          <CliffhangerBanner
            aspect={aspect}
            text={part.cliffhangerText}
            accentColor={grade.accentColor}
          />
        </Sequence>
      )}

      <SubtitleOverlay
        captions={part.captions}
        currentTimeSec={currentTimeSec}
        aspect={aspect}
        mode={episode.subtitleMode ?? "progressive"}
        highlightColor={grade.subtitleHighlight}
      />

      {hasAutoCover && part.coverImageFile && (
        <Sequence from={0} durationInFrames={3}>
          <Img
            src={staticFile(part.coverImageFile)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

export function getFullEpisodeFrames(episode: EpisodeSpec): number {
  const fps = episode.fps;
  const intro = Math.round(episode.introSec * fps);
  const chapter = Math.round(episode.chapterCardSec * fps);
  const outro = Math.round(episode.outroSec * fps);
  const partsTotal = episode.parts.reduce((acc, p) => acc + Math.round(p.durationSec * fps), 0);
  return intro + chapter * episode.parts.length + partsTotal + outro;
}

export const FullEpisodeRenderer: React.FC<{
  episode: EpisodeSpec;
  aspect: AspectMode;
  customPalettes?: Record<string, MoodPalette>;
  renderEnvironmentBack?: (ctx: CustomEnvironmentRenderCtx) => React.ReactNode;
  renderEnvironmentFront?: (ctx: CustomEnvironmentRenderCtx) => React.ReactNode;
}> = ({ episode, aspect, customPalettes, renderEnvironmentBack, renderEnvironmentFront }) => {
  const fps = episode.fps;
  const introFrames = Math.round(episode.introSec * fps);
  const chapterFrames = Math.round(episode.chapterCardSec * fps);
  const outroFrames = Math.round(episode.outroSec * fps);
  const grade = resolveStylePack(episode.stylePack);

  const coverFile =
    aspect === "9:16" ? episode.fullCoverVerticalFile : episode.fullThumbnailHorizontalFile;

  let cursor = introFrames;
  const blocks = episode.parts.map((part) => {
    const cardStart = cursor;
    const partStart = cardStart + chapterFrames;
    const partDur = Math.round(part.durationSec * fps);
    cursor = partStart + partDur;
    return { part, cardStart, partStart, partDur };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040606" }}>
      <Sequence from={0} durationInFrames={introFrames}>
        <FullIntroOverlay
          aspect={aspect}
          seriesTitle={episode.seriesTitle}
          regionLabel={episode.regionLabel}
          subtitleTagline={episode.subtitleTagline}
          accentColor={grade.accentColor}
        />
      </Sequence>

      {blocks.map(({ part, cardStart, partStart, partDur }) => (
        <React.Fragment key={part.partNumber}>
          <Sequence from={cardStart} durationInFrames={chapterFrames}>
            <ChapterInterludeCard
              aspect={aspect}
              chapterLabel={part.chapterLabel}
              title={part.title}
              accentColor={grade.accentColor}
            />
          </Sequence>
          <Sequence from={partStart} durationInFrames={partDur}>
            <PartRenderer
              episode={episode}
              part={part}
              aspect={aspect}
              standalone={false}
              customPalettes={customPalettes}
              renderEnvironmentBack={renderEnvironmentBack}
              renderEnvironmentFront={renderEnvironmentFront}
            />
          </Sequence>
        </React.Fragment>
      ))}

      <Sequence from={cursor} durationInFrames={outroFrames}>
        <ClosingOutroCard
          aspect={aspect}
          closingQuote={episode.closingQuote}
          watermark={episode.watermark}
          accentColor={grade.accentColor}
        />
      </Sequence>

      {coverFile && (
        <Sequence from={0} durationInFrames={3}>
          <Img
            src={staticFile(coverFile)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
