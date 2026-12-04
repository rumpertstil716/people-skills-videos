import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from './components/Background';
import {Burst, Flash, Hud, XpPopup} from './components/GameFx';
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
			{scene.headlines && <Headlines items={scene.headlines} top={scene.headlineTop ?? (scene.badge ? 430 : hasLabel ? 300 : 180)} />}
			{scene.slam && <Slam slam={scene.slam} />}
			{scene.bubble && <SpeechBubble bubble={scene.bubble} />}
			{scene.hud && <Hud hud={scene.hud} />}
			{scene.xp && <XpPopup text={scene.xp.text} at={scene.xp.at} x={540} y={STAGE.characterTop - 40} />}
			{scene.burst && <Burst text={scene.burst.text} at={scene.burst.at} />}
			{scene.flash && <Flash />}
			{scene.sfx?.map((fx, i) => (
				<Sequence key={i} from={Math.round(fx.at * 30)} layout="none">
					<Audio src={staticFile(`sfx/${fx.kind}.wav`)} volume={fx.volume ?? 0.6} />
				</Sequence>
			))}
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

	const local = frame - startFrames[index];
	let scale = 1;
	let shakeX = 0;
	let shakeY = 0;
	if (scene.camera === 'punch') {
		scale = 1 + 0.12 * Math.exp(-local / 6) + 0.04;
	} else if (scene.camera === 'slowZoom') {
		scale = interpolate(local, [0, 150], [1, 1.12], {extrapolateRight: 'clamp'});
	} else if (scene.camera === 'shake') {
		const amp = 18 * Math.exp(-local / 14);
		shakeX = Math.sin(local * 2.1) * amp;
		shakeY = Math.cos(local * 2.7) * amp;
	}
	const solo = (s: Scene) => (s.other.visible === false ? 1 : 0);
	const soloMix = interpolate(progress, [0, 1], [solo(prevScene), solo(scene)]);
	const calmX = interpolate(soloMix, [0, 1], [STAGE.calmX, 540]);

	return (
		<AbsoluteFill
			style={{
				background: `linear-gradient(180deg, ${COLORS.bgTop} 0%, ${COLORS.bgBottom} 100%)`,
			}}
		>
		<AbsoluteFill style={{transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`, transformOrigin: '50% 60%'}}>
			{scenes.map((s, i) => {
				const from = startFrames[i];
				const to = i + 1 < scenes.length ? startFrames[i + 1] : durationInFrames;
				return s.bg ? (
					<Sequence key={`bg${i}`} from={from} durationInFrames={Math.max(1, to - from)} name={`BG ${i + 1}`}>
						<Background kind={s.bg} clock={s.clock} />
					</Sequence>
				) : null;
			})}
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
				centerX={calmX}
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
		</AbsoluteFill>

			<Captions words={script.captions} />
		</AbsoluteFill>
	);
};
