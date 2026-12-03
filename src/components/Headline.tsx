import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Headline as HeadlineData} from '../scripts/types';
import {COLORS, FONT} from '../theme';

const Line: React.FC<{data: HeadlineData}> = ({data}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const start = Math.round((data.at ?? 0) * fps);
	if (frame < start) {
		return null;
	}
	const local = frame - start;
	const size = data.size ?? 96;
	const isHuge = size >= 200;
	const p = spring({
		frame: local,
		fps,
		config: isHuge ? {damping: 9, stiffness: 170, mass: 0.7} : {damping: 200},
		durationInFrames: isHuge ? undefined : 12,
	});
	const transform = isHuge
		? `scale(${interpolate(p, [0, 1], [1.8, 1])})`
		: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`;

	let content: React.ReactNode = data.text;
	if (data.highlight) {
		const wipe = interpolate(local, [6, 20], [0, 100], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
		});
		const parts = data.text.split(data.highlight.word);
		content = (
			<>
				{parts[0]}
				<span style={{position: 'relative', display: 'inline-block', padding: '0 14px', color: COLORS.ink}}>
					<span
						style={{
							position: 'absolute',
							inset: '6% 0',
							background: data.highlight.color,
							borderRadius: 16,
							clipPath: `inset(0 ${100 - wipe}% 0 0)`,
						}}
					/>
					<span style={{position: 'relative', color: wipe > 50 ? COLORS.ink : COLORS.text}}>
						{data.highlight.word}
					</span>
				</span>
				{parts.slice(1).join(data.highlight.word)}
			</>
		);
	}

	return (
		<div
			style={{
				fontFamily: FONT,
				fontWeight: isHuge ? 900 : 800,
				fontSize: size,
				lineHeight: 1.05,
				color: data.color ?? COLORS.text,
				textAlign: 'center',
				opacity: Math.min(1, p * 1.5),
				transform,
				letterSpacing: isHuge ? -4 : -1,
			}}
		>
			{content}
		</div>
	);
};

export const Headlines: React.FC<{items: HeadlineData[]; top?: number}> = ({items, top = 160}) => {
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 70,
				right: 70,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 24,
			}}
		>
			{items.map((item, i) => (
				<Line key={i} data={item} />
			))}
		</div>
	);
};
