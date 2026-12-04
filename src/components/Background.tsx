import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {BackgroundKind} from '../scripts/types';
import {HEIGHT, WIDTH} from '../theme';

const Stars: React.FC<{count: number; seed: number}> = ({count, seed}) => {
	const frame = useCurrentFrame();
	return (
		<>
			{Array.from({length: count}).map((_, i) => {
				const x = (Math.sin(i * 12.9898 + seed) * 43758.5453) % 1;
				const y = (Math.sin(i * 78.233 + seed) * 12345.6789) % 1;
				const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 12 + i));
				return <circle key={i} cx={Math.abs(x) * WIDTH} cy={Math.abs(y) * 820} r={i % 5 === 0 ? 3 : 2} fill="#fff" opacity={tw * 0.7} />;
			})}
		</>
	);
};

const Bedroom: React.FC<{clock?: string}> = ({clock}) => (
	<>
		<rect width={WIDTH} height={HEIGHT} fill="url(#bedWall)" />
		<defs>
			<linearGradient id="bedWall" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#141a33" />
				<stop offset="1" stopColor="#0b0e1c" />
			</linearGradient>
			<radialGradient id="moonGlow">
				<stop offset="0" stopColor="#c7d2fe" stopOpacity="0.5" />
				<stop offset="1" stopColor="#c7d2fe" stopOpacity="0" />
			</radialGradient>
		</defs>
		{/* window */}
		<rect x={640} y={760} width={340} height={360} rx={18} fill="#0a1028" stroke="#2a3563" strokeWidth={14} />
		<g clipPath="url(#win)">
			<clipPath id="win">
				<rect x={647} y={767} width={326} height={346} />
			</clipPath>
			<circle cx={880} cy={860} r={120} fill="url(#moonGlow)" />
			<circle cx={880} cy={860} r={42} fill="#e0e7ff" />
			<circle cx={700} cy={820} r={3} fill="#fff" />
			<circle cx={760} cy={960} r={2} fill="#fff" />
			<circle cx={940} cy={1040} r={3} fill="#fff" />
		</g>
		<rect x={803} y={767} width={14} height={346} fill="#2a3563" />
		<rect x={647} y={933} width={326} height={14} fill="#2a3563" />
		{/* digital clock */}
		{clock && (
			<g>
				<rect x={90} y={800} width={300} height={120} rx={18} fill="#050608" stroke="#1f2433" strokeWidth={6} />
				<text x={240} y={882} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={70} fill="#ff3b3b" style={{filter: 'drop-shadow(0 0 10px #ff3b3b)'}}>
					{clock}
				</text>
			</g>
		)}
		{/* bed behind the characters */}
		<rect x={470} y={1330} width={610} height={260} rx={30} fill="#26214a" />
		<rect x={470} y={1300} width={150} height={120} rx={30} fill="#e5e7eb" opacity={0.85} />
		<rect x={560} y={1360} width={520} height={190} rx={30} fill="#4338ca" opacity={0.75} />
		<rect width={WIDTH} y={1590} height={HEIGHT - 1590} fill="#07080f" />
	</>
);

const Gym: React.FC = () => {
	const frame = useCurrentFrame();
	const flicker = 0.85 + 0.15 * Math.sin(frame / 3) * Math.sin(frame / 7);
	return (
		<>
			<defs>
				<linearGradient id="gymWall" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#1c1c24" />
					<stop offset="1" stopColor="#121217" />
				</linearGradient>
			</defs>
			<rect width={WIDTH} height={HEIGHT} fill="url(#gymWall)" />
			{/* wall panels */}
			{[0, 1, 2, 3].map((i) => (
				<rect key={i} x={20 + i * 265} y={760} width={245} height={560} rx={10} fill="#1f2029" stroke="#2b2c38" strokeWidth={4} />
			))}
			{/* neon sign */}
			<text
				x={WIDTH / 2}
				y={880}
				textAnchor="middle"
				fontFamily="Inter, sans-serif"
				fontWeight={900}
				fontSize={84}
				fill="none"
				stroke="#FFB020"
				strokeWidth={5}
				opacity={0.55 * flicker}
				style={{filter: 'drop-shadow(0 0 14px #FFB020)'}}
			>
				NO DAYS OFF
			</text>
			{/* dumbbell rack */}
			<rect x={40} y={1450} width={1000} height={22} rx={8} fill="#3a3b46" />
			<rect x={40} y={1520} width={1000} height={22} rx={8} fill="#3a3b46" />
			{Array.from({length: 9}).map((_, i) => (
				<g key={i} transform={`translate(${90 + i * 112} 1430)`}>
					<rect x={-34} y={-6} width={68} height={12} rx={6} fill="#6b7280" />
					<rect x={-46} y={-22} width={20} height={44} rx={6} fill="#111827" />
					<rect x={26} y={-22} width={20} height={44} rx={6} fill="#111827" />
				</g>
			))}
			<rect width={WIDTH} y={1590} height={HEIGHT - 1590} fill="#0a0a0d" />
			<rect width={WIDTH} y={1590} height={6} fill="#FFB020" opacity={0.25} />
		</>
	);
};

const Sunrise: React.FC = () => {
	const frame = useCurrentFrame();
	const rise = interpolate(frame, [0, 120], [40, 0], {extrapolateRight: 'clamp'});
	return (
		<>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#1e1b4b" />
					<stop offset="0.45" stopColor="#7c3aed" />
					<stop offset="0.7" stopColor="#f97316" />
					<stop offset="0.85" stopColor="#fbbf24" />
				</linearGradient>
				<radialGradient id="sunGlow">
					<stop offset="0" stopColor="#fde68a" stopOpacity="0.9" />
					<stop offset="1" stopColor="#fde68a" stopOpacity="0" />
				</radialGradient>
			</defs>
			<rect width={WIDTH} height={HEIGHT} fill="url(#sky)" />
			<circle cx={WIDTH / 2} cy={1330 + rise} r={340} fill="url(#sunGlow)" />
			<circle cx={WIDTH / 2} cy={1330 + rise} r={150} fill="#fde68a" />
			{/* mountains */}
			<path d={`M0 1420 L180 1180 L330 1330 L520 1090 L700 1320 L860 1160 L1080 1400 L1080 1600 L0 1600 Z`} fill="#3b0764" opacity={0.85} />
			<path d={`M0 1480 L240 1300 L420 1440 L620 1260 L820 1450 L1080 1330 L1080 1600 L0 1600 Z`} fill="#1e1036" />
			<rect width={WIDTH} y={1590} height={HEIGHT - 1590} fill="#0f0a1e" />
		</>
	);
};

const Game: React.FC = () => {
	const frame = useCurrentFrame();
	const offset = (frame * 4) % 80;
	return (
		<>
			<rect width={WIDTH} height={HEIGHT} fill="#0b0618" />
			{/* perspective grid floor */}
			{Array.from({length: 14}).map((_, i) => {
				const y = 1100 + Math.pow(i / 13, 2) * 500 + (offset / 80) * 8;
				return <line key={`h${i}`} x1={0} x2={WIDTH} y1={y} y2={y} stroke="#a855f7" strokeOpacity={0.15 + i * 0.03} strokeWidth={3} />;
			})}
			{Array.from({length: 17}).map((_, i) => {
				const x = (i - 8) * 140;
				return <line key={`v${i}`} x1={WIDTH / 2 + x * 0.15} y1={1100} x2={WIDTH / 2 + x * 1.6} y2={1600} stroke="#22d3ee" strokeOpacity={0.3} strokeWidth={3} />;
			})}
			<rect width={WIDTH} y={1590} height={HEIGHT - 1590} fill="#05020c" />
		</>
	);
};

const Spotlight: React.FC = () => (
	<>
		<defs>
			<radialGradient id="spot" cx="0.5" cy="0.75" r="0.6">
				<stop offset="0" stopColor="#ffffff" stopOpacity="0.22" />
				<stop offset="1" stopColor="#ffffff" stopOpacity="0" />
			</radialGradient>
		</defs>
		<rect width={WIDTH} height={HEIGHT} fill="#08080b" />
		<path d={`M ${WIDTH / 2 - 60} 0 L ${WIDTH / 2 + 60} 0 L ${WIDTH - 40} 1600 L 40 1600 Z`} fill="url(#spot)" />
		<ellipse cx={WIDTH / 2} cy={1595} rx={480} ry={60} fill="#ffffff" opacity={0.08} />
		<rect width={WIDTH} y={1600} height={HEIGHT - 1600} fill="#050507" />
	</>
);

const Stage: React.FC = () => {
	const frame = useCurrentFrame();
	const sway = Math.sin(frame / 40) * 6;
	const seats = (y: number, n: number, w: number, op: number) =>
		Array.from({length: n}).map((_, i) => {
			const x = (WIDTH - n * w) / 2 + i * w;
			return <path key={`${y}-${i}`} d={`M${x + 6} ${y + 70} L${x + 6} ${y + 18} Q${x + 6} ${y} ${x + 24} ${y} L${x + w - 24} ${y} Q${x + w - 6} ${y} ${x + w - 6} ${y + 18} L${x + w - 6} ${y + 70} Z`} fill="#1a1013" opacity={op} />;
		});
	return (
		<>
			<defs>
				<radialGradient id="stageSpot" cx="0.5" cy="0.62" r="0.55">
					<stop offset="0" stopColor="#ffe9c4" stopOpacity="0.30" />
					<stop offset="1" stopColor="#ffe9c4" stopOpacity="0" />
				</radialGradient>
				<linearGradient id="curtain" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#3b0d17" />
					<stop offset="0.5" stopColor="#6b1a2a" />
					<stop offset="1" stopColor="#3b0d17" />
				</linearGradient>
			</defs>
			<rect width={WIDTH} height={HEIGHT} fill="#0d0a0c" />
			<rect width={WIDTH} height={HEIGHT} fill="url(#stageSpot)" />
			{/* curtains */}
			{[0, 1, 2].map((i) => (
				<rect key={`l${i}`} x={-40 + i * 46} y={0} width={70} height={1600} fill="url(#curtain)" transform={`skewX(${sway * 0.1})`} opacity={0.95} />
			))}
			{[0, 1, 2].map((i) => (
				<rect key={`r${i}`} x={WIDTH - 30 - i * 46} y={0} width={70} height={1600} fill="url(#curtain)" transform={`skewX(${-sway * 0.1})`} opacity={0.95} />
			))}
			<rect x={0} y={0} width={WIDTH} height={60} fill="#4a1220" />
			{/* stage floor */}
			<rect x={0} y={1560} width={WIDTH} height={60} fill="#2a1a14" />
			<ellipse cx={WIDTH / 2} cy={1566} rx={420} ry={34} fill="#ffe9c4" opacity={0.10} />
			{/* empty seats */}
			<rect x={0} y={1620} width={WIDTH} height={HEIGHT - 1620} fill="#08060a" />
			{seats(1650, 9, 120, 0.9)}
			{seats(1745, 8, 138, 0.95)}
			{seats(1845, 7, 160, 1)}
		</>
	);
};

export const Background: React.FC<{kind?: BackgroundKind; clock?: string}> = ({kind = 'plain', clock}) => {
	const {fps} = useVideoConfig();
	void fps;
	if (kind === 'plain') {
		return null;
	}
	return (
		<svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
			{kind === 'bedroom' && <Bedroom clock={clock} />}
			{kind === 'gym' && <Gym />}
			{kind === 'sunrise' && <Sunrise />}
			{kind === 'game' && <Game />}
			{kind === 'spotlight' && <Spotlight />}
			{kind === 'stage' && <Stage />}
			{(kind === 'bedroom' || kind === 'game') && <Stars count={kind === 'game' ? 40 : 0} seed={3} />}
		</svg>
	);
};
