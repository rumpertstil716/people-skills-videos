import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Hud as HudData} from '../scripts/types';
import {COLORS, FONT} from '../theme';

/** Level badge + XP bar across the top. Fills from `from` to `xp` at the start of the scene. */
export const Hud: React.FC<{hud: HudData}> = ({hud}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const start = Math.round((hud.fillAt ?? 0.3) * fps);
	const p = spring({frame: frame - start, fps, config: {damping: 200}, durationInFrames: 18});
	const fill = interpolate(p, [0, 1], [hud.from ?? hud.xp, hud.xp]);
	const full = fill >= 0.999;
	return (
		<div
			style={{
				position: 'absolute',
				top: 52,
				left: 60,
				right: 60,
				display: 'flex',
				alignItems: 'center',
				gap: 22,
				fontFamily: FONT,
			}}
		>
			<div
				style={{
					padding: '10px 22px',
					borderRadius: 18,
					background: COLORS.accent,
					color: COLORS.ink,
					fontWeight: 900,
					fontSize: 40,
					boxShadow: '0 0 24px rgba(255,176,32,0.45)',
					whiteSpace: 'nowrap',
				}}
			>
				LVL {hud.level}
			</div>
			<div style={{flex: 1, height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.12)', overflow: 'hidden', border: '3px solid rgba(255,255,255,0.25)'}}>
				<div
					style={{
						width: `${fill * 100}%`,
						height: '100%',
						background: full ? 'linear-gradient(90deg,#36D399,#FFB020)' : 'linear-gradient(90deg,#22d3ee,#36D399)',
						boxShadow: '0 0 18px rgba(54,211,153,0.7)',
					}}
				/>
			</div>
			<div style={{color: '#fff', fontWeight: 800, fontSize: 34, whiteSpace: 'nowrap'}}>XP</div>
		</div>
	);
};

/** "+10 XP" floating up from a character's head. */
export const XpPopup: React.FC<{text: string; at: number; x: number; y: number}> = ({text, at, x, y}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const start = Math.round(at * fps);
	if (frame < start) {
		return null;
	}
	const local = frame - start;
	const pop = spring({frame: local, fps, config: {damping: 9, stiffness: 200}});
	const rise = interpolate(local, [0, 45], [0, -140], {extrapolateRight: 'clamp'});
	const fade = interpolate(local, [30, 50], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y + rise,
				transform: `translateX(-50%) scale(${pop})`,
				fontFamily: FONT,
				fontWeight: 900,
				fontSize: 92,
				color: COLORS.right,
				WebkitTextStroke: `10px ${COLORS.bgBottom}`,
				paintOrder: 'stroke fill',
				opacity: fade,
				whiteSpace: 'nowrap',
				textShadow: '0 0 30px rgba(54,211,153,0.8)',
			}}
		>
			{text}
		</div>
	);
};

/** Big celebratory burst: rotating rays, confetti and a huge word. */
export const Burst: React.FC<{text: string; at: number}> = ({text, at}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const start = Math.round(at * fps);
	if (frame < start) {
		return null;
	}
	const local = frame - start;
	const pop = spring({frame: local, fps, config: {damping: 8, stiffness: 180, mass: 0.8}});
	const rays = Array.from({length: 16});
	const confetti = Array.from({length: 70});
	const colors = [COLORS.accent, COLORS.right, '#22d3ee', '#f472b6', '#ffffff'];
	return (
		<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<g transform={`translate(540 560) rotate(${local * 1.5}) scale(${pop})`}>
					{rays.map((_, i) => (
						<path key={i} d="M0 0 L-60 -900 L60 -900 Z" fill={i % 2 ? COLORS.accent : '#ffffff'} opacity={0.12} transform={`rotate(${(360 / rays.length) * i})`} />
					))}
				</g>
				{confetti.map((_, i) => {
					const seed = Math.sin(i * 91.7) * 1000;
					const vx = ((seed % 1) - 0.5) * 34;
					const vy = -18 - Math.abs((seed * 3) % 1) * 22;
					const t = local;
					const x = 540 + vx * t;
					const y = 560 + vy * t + 0.9 * t * t;
					return (
						<rect
							key={i}
							x={x}
							y={y}
							width={18}
							height={30}
							fill={colors[i % colors.length]}
							transform={`rotate(${t * 12 + i * 40} ${x + 9} ${y + 15})`}
							opacity={interpolate(t, [40, 70], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
						/>
					);
				})}
			</svg>
			<div
				style={{
					position: 'absolute',
					top: 460,
					left: 0,
					right: 0,
					textAlign: 'center',
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: 170,
					letterSpacing: -4,
					color: COLORS.accent,
					WebkitTextStroke: `14px ${COLORS.ink}`,
					paintOrder: 'stroke fill',
					transform: `scale(${interpolate(pop, [0, 1], [2.4, 1])}) rotate(-5deg)`,
					textShadow: '0 0 60px rgba(255,176,32,0.8)',
				}}
			>
				{text}
			</div>
		</div>
	);
};

/** White flash at the start of a scene. */
export const Flash: React.FC = () => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, 7], [0.85, 0], {extrapolateRight: 'clamp'});
	return <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: o, pointerEvents: 'none'}} />;
};
