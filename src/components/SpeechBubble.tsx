import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Bubble} from '../scripts/types';
import {COLORS, FONT, HEIGHT, STAGE} from '../theme';

const STYLES = {
	neutral: {bg: COLORS.bubble, border: 'transparent', text: COLORS.ink},
	wrong: {bg: '#FFE4E4', border: COLORS.wrong, text: COLORS.ink},
	right: {bg: '#E2FAEF', border: COLORS.right, text: COLORS.ink},
};

const renderText = (text: string, emphasis: string[] = []) => {
	if (emphasis.length === 0) {
		return text;
	}
	return text.split(/(\s+)/).map((part, i) => {
		const clean = part.replace(/[^A-Za-z0-9']/g, '');
		const isEmphasis = emphasis.includes(clean);
		return (
			<span key={i} style={isEmphasis ? {color: COLORS.wrong} : undefined}>
				{part}
			</span>
		);
	});
};

export const SpeechBubble: React.FC<{bubble: Bubble}> = ({bubble}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const startFrame = Math.round((bubble.at ?? 0) * fps);
	const thinkingFrames = Math.round((bubble.thinkingFor ?? 0) * fps);
	const textFrame = startFrame + thinkingFrames;

	if (frame < startFrame) {
		return null;
	}

	const thinking = frame < textFrame;
	const popFrom = thinking ? startFrame : textFrame;
	const pop = spring({frame: frame - popFrom, fps, config: {damping: 12, stiffness: 180, mass: 0.6}});
	const scale = interpolate(pop, [0, 1], [0.55, 1]);
	const opacity = interpolate(frame - startFrame, [0, 4], [0, 1], {extrapolateRight: 'clamp'});

	const style = STYLES[bubble.kind ?? 'neutral'];
	const isCalm = bubble.from === 'calm';
	const anchorX = isCalm ? STAGE.calmBubbleX : STAGE.otherBubbleX;
	const tailLeft = isCalm ? '30%' : '70%';

	const dots = [0, 1, 2].map((i) => {
		const bounce = Math.sin((frame - startFrame) / 4 - i * 0.9);
		return (
			<span
				key={i}
				style={{
					display: 'inline-block',
					width: 26,
					height: 26,
					borderRadius: 13,
					margin: '0 10px',
					background: COLORS.ink,
					opacity: 0.55 + 0.45 * Math.max(0, bounce),
					transform: `translateY(${-8 * Math.max(0, bounce)}px)`,
				}}
			/>
		);
	});

	return (
		<div
			style={{
				position: 'absolute',
				left: anchorX,
				bottom: HEIGHT - STAGE.bubbleBottom,
				transform: `translateX(-50%) scale(${scale})`,
				transformOrigin: `${tailLeft} 100%`,
				opacity,
				maxWidth: 640,
				width: 'max-content',
			}}
		>
			<div
				style={{
					position: 'relative',
					background: style.bg,
					border: `6px solid ${style.border}`,
					borderRadius: 48,
					padding: thinking ? '34px 40px' : '34px 46px',
					fontFamily: FONT,
					fontWeight: 800,
					fontSize: 54,
					lineHeight: 1.15,
					color: style.text,
					textAlign: 'center',
					boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
				}}
			>
				{thinking ? dots : <>“{renderText(bubble.text, bubble.emphasis)}”</>}
				<div
					style={{
						position: 'absolute',
						left: tailLeft,
						bottom: -22,
						width: 44,
						height: 44,
						background: style.bg,
						borderRight: `6px solid ${style.border}`,
						borderBottom: `6px solid ${style.border}`,
						transform: 'translateX(-50%) rotate(45deg)',
						borderBottomRightRadius: 8,
					}}
				/>
			</div>
		</div>
	);
};
