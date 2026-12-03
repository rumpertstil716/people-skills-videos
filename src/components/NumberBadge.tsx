import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT} from '../theme';

export const NumberBadge: React.FC<{value: number; at?: number; top?: number}> = ({
	value,
	at = 0,
	top = 300,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const start = Math.round(at * fps);
	if (frame < start) {
		return null;
	}
	const pop = spring({frame: frame - start, fps, config: {damping: 10, stiffness: 160, mass: 0.7}});
	const size = 230;

	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: '50%',
				width: size,
				height: size,
				marginLeft: -size / 2,
				borderRadius: size / 2,
				background: COLORS.accent,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				fontFamily: FONT,
				fontWeight: 900,
				fontSize: 150,
				color: COLORS.ink,
				transform: `scale(${interpolate(pop, [0, 1], [0.3, 1])}) rotate(${interpolate(pop, [0, 1], [-20, 0])}deg)`,
				boxShadow: '0 20px 50px rgba(255,176,32,0.35)',
			}}
		>
			{value}
		</div>
	);
};
