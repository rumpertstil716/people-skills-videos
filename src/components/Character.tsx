import React from 'react';
import {interpolate} from 'remotion';
import type {CharacterState, Mood, Pose} from '../scripts/types';
import {COLORS} from '../theme';

// Numbers behind each pose, so poses can be blended smoothly from one scene to the next.
type PoseShape = {
	frontArm: number; // degrees; 0 = hanging down, negative = raised forward
	backArm: number; // degrees; positive = raised backward
	shoulderLift: number; // px the shoulders/arms rise (tension)
	lean: number; // degrees the whole body leans forward (+) or back (-)
	headTilt: number;
	crossed: number; // 0..1 arms-crossed blend
	nod: number; // 0..1 nodding amount
	shake: number; // 0..1 agitated shake
};

const POSES: Record<Pose, PoseShape> = {
	neutral: {frontArm: 10, backArm: -10, shoulderLift: 0, lean: 0, headTilt: 0, crossed: 0, nod: 0, shake: 0},
	relaxed: {frontArm: 20, backArm: -16, shoulderLift: -4, lean: -2, headTilt: 5, crossed: 0, nod: 0, shake: 0},
	smiling: {frontArm: 14, backArm: -14, shoulderLift: 0, lean: 0, headTilt: 4, crossed: 0, nod: 0, shake: 0},
	tense: {frontArm: 4, backArm: -4, shoulderLift: 14, lean: 3, headTilt: -4, crossed: 0, nod: 0, shake: 0},
	pointing: {frontArm: -98, backArm: -8, shoulderLift: 0, lean: 5, headTilt: 0, crossed: 0, nod: 0, shake: 0},
	raisedPalm: {frontArm: -140, backArm: -10, shoulderLift: 0, lean: -2, headTilt: 3, crossed: 0, nod: 0, shake: 0},
	armsCrossed: {frontArm: 10, backArm: -10, shoulderLift: 4, lean: -3, headTilt: -3, crossed: 1, nod: 0, shake: 0},
	nodding: {frontArm: 12, backArm: -12, shoulderLift: 0, lean: 0, headTilt: 0, crossed: 0, nod: 1, shake: 0},
	angry: {frontArm: -38, backArm: 38, shoulderLift: 8, lean: 6, headTilt: -2, crossed: 0, nod: 0, shake: 1},
	holdPhone: {frontArm: -58, backArm: -8, shoulderLift: 6, lean: 6, headTilt: 10, crossed: 0, nod: 0, shake: 0},
	lift: {frontArm: -168, backArm: -12, shoulderLift: 4, lean: -2, headTilt: -4, crossed: 0, nod: 0, shake: 0.25},
	flex: {frontArm: -150, backArm: 150, shoulderLift: 0, lean: 0, headTilt: -4, crossed: 0, nod: 0, shake: 0},
};

type MoodShape = {
	brow: number; // + = inner ends down (angry), - = inner ends up (worried)
	browY: number;
	mouthCurve: number; // -1 frown .. 1 smile
	mouthOpen: number; // 0..1
	blush: number;
};

const MOODS: Record<Mood, MoodShape> = {
	neutral: {brow: 0, browY: 0, mouthCurve: 0.1, mouthOpen: 0, blush: 0},
	tense: {brow: -14, browY: -4, mouthCurve: -0.35, mouthOpen: 0, blush: 0},
	angry: {brow: 20, browY: 5, mouthCurve: -0.7, mouthOpen: 0.35, blush: 0},
	happy: {brow: -4, browY: -7, mouthCurve: 0.95, mouthOpen: 0.2, blush: 1},
	soft: {brow: -6, browY: -3, mouthCurve: 0.45, mouthOpen: 0, blush: 0.4},
	thinking: {brow: -8, browY: -6, mouthCurve: -0.05, mouthOpen: 0, blush: 0},
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const blend = <T extends Record<string, number>>(a: T, b: T, t: number): T => {
	const out = {} as Record<string, number>;
	for (const key of Object.keys(a)) {
		out[key] = mix(a[key], b[key], t);
	}
	return out as T;
};

type Props = {
	who: 'calm' | 'other';
	state: CharacterState;
	prevState: CharacterState;
	/** 0..1 progress of the blend from prevState to state. */
	progress: number;
	/** Frame of the whole video, used for idle motion and blinking. */
	frame: number;
	fps: number;
	centerX: number;
	top: number;
	width: number;
	height: number;
};

export const Character: React.FC<Props> = ({
	who,
	state,
	prevState,
	progress,
	frame,
	fps,
	centerX,
	top,
	width,
	height,
}) => {
	const pose = blend(POSES[prevState.pose], POSES[state.pose], progress);
	const mood = blend(MOODS[prevState.mood], MOODS[state.mood], progress);
	const opacity = mix(prevState.visible === false ? 0 : 1, state.visible === false ? 0 : 1, progress);
	const muscle = mix(prevState.muscle ?? 0, state.muscle ?? 0, progress);
	const prop = progress > 0.5 ? state.prop : prevState.prop;
	const armW = 46 + 22 * muscle;
	const bodyW = 180 + 70 * muscle;

	if (opacity <= 0.001) {
		return null;
	}

	const isCalm = who === 'calm';
	const shirt = isCalm ? COLORS.calmShirt : COLORS.otherShirt;
	const shirtShade = isCalm ? COLORS.calmShirtShade : COLORS.otherShirtShade;
	const hair = isCalm ? COLORS.calmHair : COLORS.otherHair;

	const t = frame / fps;
	const phase = isCalm ? 0 : 1.7;

	// Idle breathing, nodding and agitation.
	const breathe = Math.sin(t * 2.2 + phase) * 0.012;
	const nodY = pose.nod * Math.max(0, Math.sin(t * 7)) * 14;
	const shakeX = pose.shake * Math.sin(t * 38) * 4;
	const armSwing = Math.sin(t * 2.2 + phase) * 2;

	// Blink for 4 frames roughly every 3.3 s, offset per character.
	const blinkCycle = Math.round(3.3 * fps);
	const blinkFrame = (frame + (isCalm ? 0 : 47)) % blinkCycle;
	const eyeScale = blinkFrame < 4 ? interpolate(blinkFrame, [0, 2, 4], [1, 0.1, 1]) : 1;

	const shoulderY = 300 - pose.shoulderLift;
	const frontShoulder = {x: 250 + 35 * muscle, y: shoulderY};
	const backShoulder = {x: 110 - 35 * muscle, y: shoulderY};

	const propEl = (kind: 'phone' | 'dumbbell' | undefined) => {
		if (kind === 'phone') {
			return (
				<g transform="translate(0 176) rotate(90)">
					<rect x={-24} y={-40} width={48} height={80} rx={10} fill="#111827" />
					<rect x={-19} y={-34} width={38} height={66} rx={6} fill="#7dd3fc" />
					<circle cx={0} cy={0} r={70} fill="#7dd3fc" opacity={0.12} />
				</g>
			);
		}
		if (kind === 'dumbbell') {
			return (
				<g transform="translate(0 176)">
					<rect x={-58} y={-8} width={116} height={16} rx={8} fill="#9ca3af" />
					<rect x={-70} y={-34} width={24} height={68} rx={8} fill="#1f2937" />
					<rect x={46} y={-34} width={24} height={68} rx={8} fill="#1f2937" />
				</g>
			);
		}
		return null;
	};

	const arm = (angle: number, shoulder: {x: number; y: number}, fill: string, raisedPalm: boolean, held?: 'phone' | 'dumbbell') => (
		<g transform={`translate(${shoulder.x} ${shoulder.y}) rotate(${angle})`}>
			<rect x={-armW / 2} y={-10} width={armW} height={170} rx={armW / 2} fill={fill} />
			{muscle > 0.05 && <ellipse cx={0} cy={60} rx={armW / 2 + 8 * muscle} ry={34 + 6 * muscle} fill={fill} />}
			{raisedPalm && !held ? (
				<rect x={-26} y={150} width={52} height={60} rx={22} fill={COLORS.skin} />
			) : (
				<circle cx={0} cy={172} r={27 + 4 * muscle} fill={COLORS.skin} />
			)}
			{propEl(held)}
		</g>
	);

	const crossedOpacity = pose.crossed;
	const looseOpacity = 1 - pose.crossed;

	const mouthC = mood.mouthCurve * 22;
	const mouthO = mood.mouthOpen * 34;
	const mouthPath = `M -30 0 Q 0 ${mouthC} 30 0 Q 0 ${mouthC + mouthO} -30 0 Z`;

	const brow = (cx: number, side: 'left' | 'right') => {
		// "inner" end is toward the face centre (x ≈ 6).
		const angle = side === 'left' ? mood.brow : -mood.brow;
		return (
			<rect
				x={cx - 20}
				y={-46 + mood.browY}
				width={40}
				height={10}
				rx={5}
				fill={COLORS.ink}
				transform={`rotate(${angle} ${cx} ${-41 + mood.browY})`}
			/>
		);
	};

	return (
		<div
			style={{
				position: 'absolute',
				left: centerX - width / 2,
				top,
				width,
				height,
				opacity,
				transform: `translateX(${shakeX}px) scaleX(${isCalm ? 1 : -1})`,
			}}
		>
			<svg viewBox="0 0 360 560" width={width} height={height} style={{overflow: 'visible'}}>
				<g transform={`rotate(${pose.lean} 180 540)`}>
					{/* Back arm, behind the body */}
					<g opacity={looseOpacity}>{arm(pose.backArm - armSwing, backShoulder, shirtShade, false)}</g>

					{/* Body */}
					<g transform={`translate(180 520) scale(1 ${1 + breathe}) translate(-180 -520)`}>
						<rect x={180 - bodyW / 2} y={250} width={bodyW} height={280} rx={84} fill={shirt} />
						{muscle > 0.05 && (
							<path d={`M ${200 - 10} 330 Q ${200 + 30 * muscle} ${340} ${200 + 50 * muscle} 330`} stroke={shirtShade} strokeWidth={6} fill="none" opacity={muscle} />
						)}
						<rect x={150} y={250} width={60} height={22} rx={11} fill={COLORS.skinShade} />
					</g>

					{/* Front arm */}
					<g opacity={looseOpacity}>
						{arm(pose.frontArm + armSwing, frontShoulder, shirt, pose.frontArm < -120, prop)}
					</g>

					{/* Crossed arms */}
					<g opacity={crossedOpacity}>
						<rect x={84} y={shoulderY + 70} width={196} height={50} rx={25} fill={shirtShade} />
						<rect x={80} y={shoulderY + 105} width={200} height={50} rx={25} fill={shirt} />
						<circle cx={92} cy={shoulderY + 96} r={25} fill={COLORS.skin} />
						<circle cx={270} cy={shoulderY + 130} r={25} fill={COLORS.skin} />
					</g>

					{/* Head */}
					<g transform={`translate(180 ${150 - pose.shoulderLift * 0.4 + nodY}) rotate(${pose.headTilt})`}>
						{!isCalm && <rect x={-108} y={-70} width={216} height={170} rx={70} fill={hair} />}
						<circle cx={0} cy={0} r={100} fill={COLORS.skin} />
						{isCalm ? (
							<>
								{/* Short textured cut: full cap, sideburn and a quiff */}
								<path
									d="M -106 6 C -116 -74 -70 -128 0 -124 C 64 -134 120 -92 107 -6 C 99 -38 88 -56 66 -62 C 42 -48 2 -44 -28 -62 C -52 -48 -82 -36 -106 6 Z"
									fill={hair}
								/>
								<path d="M -34 -112 C -14 -152 44 -156 66 -118 C 40 -128 0 -124 -34 -112 Z" fill={hair} />
								<rect x={-106} y={-20} width={22} height={58} rx={10} fill={hair} />
							</>
						) : (
							<>
								{/* Longer hair with full bangs and a side lock */}
								<path
									d="M -110 14 C -122 -90 -42 -134 20 -128 C 94 -124 124 -70 110 4 C 102 -26 92 -44 72 -52 C 42 -34 -10 -38 -42 -58 C -62 -40 -92 -18 -110 14 Z"
									fill={hair}
								/>
								<rect x={-114} y={-30} width={44} height={128} rx={22} fill={hair} />
							</>
						)}
						{/* Ear */}
						<circle cx={-88} cy={10} r={18} fill={COLORS.skinShade} />

						{/* Eyes (shifted toward the facing side) */}
						<g transform={`translate(0 6) scale(1 ${eyeScale}) translate(0 -6)`}>
							<ellipse cx={-14} cy={6} rx={12} ry={15} fill={COLORS.ink} />
							<ellipse cx={46} cy={6} rx={12} ry={15} fill={COLORS.ink} />
							<circle cx={-10} cy={1} r={4} fill="#FFFFFF" />
							<circle cx={50} cy={1} r={4} fill="#FFFFFF" />
						</g>
						{brow(-14, 'left')}
						{brow(46, 'right')}

						{/* Blush */}
						<circle cx={-40} cy={40} r={14} fill="#F08A7E" opacity={mood.blush * 0.45} />
						<circle cx={74} cy={40} r={14} fill="#F08A7E" opacity={mood.blush * 0.45} />

						{/* Mouth */}
						<g transform="translate(16 54)">
							<path
								d={mouthPath}
								fill={mood.mouthOpen > 0.03 ? COLORS.ink : 'none'}
								stroke={COLORS.ink}
								strokeWidth={7}
								strokeLinejoin="round"
								strokeLinecap="round"
							/>
						</g>
					</g>
				</g>
			</svg>
		</div>
	);
};
