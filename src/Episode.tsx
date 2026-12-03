import React from 'react';
import {AbsoluteFill, Audio, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from './components/Caption';
import {Character} from './components/Character';
import {Headlines} from './components/Headline';
import {NumberBadge} from './components/NumberBadge';
import {Slam} from './components/Slam';
import {SpeechBubble} from './components/SpeechBubble';
import {WrongRightLabel} from './components/WrongRightLabel';
import type {Scene, VideoScript} from './scripts/types';
import {COLORS, STAGE} from './theme';

/** Everything that belongs to one scene and disappears when the next one starts. */
const SceneOverlay: React.FC<{scene: Scene}> = ({scene}) => {
	const hasLabel = Boolean(scene.label);
	return (
		<AbsoluteFill>
			{scene.label && <WrongRightLabel label={scene.label} />}
			{scene.badge && <NumberBadge value={scene.badge.value} at={scene.badge.at} top={hasLabel ? 300 : 200} />}
			{scene.headlines && <Headlines items={scene.headlines} top={hasLabel ? 300 : 180} />}
			{scene.slam && <Slam slam={scene.slam} />}
			{scene.bubble && <SpeechBubble bubble={scene.bubble} />}
		</AbsoluteFill>
	);
};

export const Episode: React.FC<{script: VideoScript}> = ({script}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const scenes = script.scenes;
	const startFrames = scenes.map((s) => Math.round(s.start * fps));

	// Which scene are we in, and how far into its pose change?
	let index = 0;
	for (let i = 0; i < startFrames.length; i++) {
		if (frame >= startFrames[i]) {
			index = i;
		}
	}
	const scene = scenes[index];
	const prevScene = scenes[Math.max(0, index - 1)];
	const progress =
		index === 0
			? 1
			: spring({frame: frame - startFrames[index], fps, config: {damping: 200}, durationInFrames: 12});

	return (
		<AbsoluteFill
			style={{
				background: `linear-gradient(180deg, ${COLORS.bgTop} 0%, ${COLORS.bgBottom} 100%)`,
			}}
		>
			<Audio src={staticFile(script.voiceover.file)} volume={script.voiceover.volume ?? 1} />
			{script.music && <Audio src={staticFile(script.music.file)} volume={script.music.volume ?? 0.15} loop />}

			{/* Soft floor light under the characters */}
			<div
				style={{
					position: 'absolute',
					left: 90,
					right: 90,
					top: STAGE.characterTop + STAGE.characterHeight - 60,
					height: 120,
					borderRadius: '50%',
					background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 70%)',
				}}
			/>

			<Character
				who="calm"
				state={scene.calm}
				prevState={prevScene.calm}
				progress={progress}
				frame={frame}
				fps={fps}
				centerX={STAGE.calmX}
				top={STAGE.characterTop}
				width={STAGE.characterWidth}
				height={STAGE.characterHeight}
			/>
			<Character
				who="other"
				state={scene.other}
				prevState={prevScene.other}
				progress={progress}
				frame={frame}
				fps={fps}
				centerX={STAGE.otherX}
				top={STAGE.characterTop}
				width={STAGE.characterWidth}
				height={STAGE.characterHeight}
			/>

			{scenes.map((s, i) => {
				const from = startFrames[i];
				const to = i + 1 < scenes.length ? startFrames[i + 1] : durationInFrames;
				return (
					<Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)} name={`Scene ${i + 1}`}>
						<SceneOverlay scene={s} />
					</Sequence>
				);
			})}

			<Captions words={script.captions} />
		</AbsoluteFill>
	);
};
