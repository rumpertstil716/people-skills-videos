import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Slam as SlamData} from '../scripts/types';
import {COLORS, FONT} from '../theme';

export const Slam: React.FC<{slam: SlamData; top?: number}> = ({slam, top = 470}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const start = Math.round(slam.at * fps);
	if (frame < start) {
		return null;
	}
	const local = frame - start;
	const p = spring({frame: local, fps, config: {damping: 14, stiffness: 260, mass: 0.8}});
	const shake = local < 10 ? Math.sin(local * 3) * (10 - local) * 1.5 : 0;

	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 0,
				right: 0,
				display: 'flex',
				justifyContent: 'center',
				transform: `translateX(${shake}px)`,
			}}
		>
			<div
				style={{
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: slam.size ?? 150,
					maxWidth: 960,
					textAlign: 'center',
					lineHeight: 1.05,
					letterSpacing: -2,
					color: COLORS.text,
					background: slam.color ?? COLORS.wrong,
					padding: '6px 40px 14px',
					borderRadius: 24,
					transform: `scale(${interpolate(p, [0, 1], [2.6, 1])}) rotate(-4deg)`,
					opacity: Math.min(1, local / 3),
					boxShadow: '0 24px 60px rgba(255,77,79,0.4)',
				}}
			>
				{slam.text}
			</div>
		</div>
	);
};
