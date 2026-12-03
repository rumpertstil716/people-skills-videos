import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Label} from '../scripts/types';
import {COLORS, FONT} from '../theme';

const LOOK = {
	wrong: {color: COLORS.wrong, bg: 'rgba(255,77,79,0.16)', icon: '✕'},
	right: {color: COLORS.right, bg: 'rgba(54,211,153,0.16)', icon: '✓'},
	accent: {color: COLORS.accent, bg: 'rgba(255,176,32,0.16)', icon: '↑'},
};

export const WrongRightLabel: React.FC<{label: Label; top?: number}> = ({label, top = 150}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const start = Math.round((label.at ?? 0) * fps);
	if (frame < start) {
		return null;
	}
	const p = spring({frame: frame - start, fps, config: {damping: 200}, durationInFrames: 10});
	const look = LOOK[label.kind];

	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 0,
				right: 0,
				display: 'flex',
				justifyContent: 'center',
				opacity: p,
				transform: `translateY(${interpolate(p, [0, 1], [-30, 0])}px)`,
			}}
		>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 18,
					padding: '18px 40px',
					borderRadius: 999,
					background: look.bg,
					border: `4px solid ${look.color}`,
					color: look.color,
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: 48,
					letterSpacing: 2,
				}}
			>
				<span>{look.icon}</span>
				<span>{label.text}</span>
			</div>
		</div>
	);
};
