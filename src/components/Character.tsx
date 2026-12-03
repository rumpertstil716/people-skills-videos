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
	const frontShoulder = {x: 250, y: shoulderY};
	const backShoulder = {x: 110, y: shoulderY};

	const arm = (angle: number, shoulder: {x: number; y: number}, fill: string, raisedPalm: boolean) => (
		<g transform={`translate(${shoulder.x} ${shoulder.y}) rotate(${angle})`}>
			<rect x={-23} y={-10} width={46} height={170} rx={23} fill={fill} />
			{raisedPalm ? (
				<rect x={-26} y={150} width={52} height={60} rx={22} fill={COLORS.skin} />
			) : (
				<circle cx={0} cy={172} r={27} fill={COLORS.skin} />
			)}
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
						<rect x={90} y={250} width={180} height={280} rx={84} fill={shirt} />
						<rect x={150} y={250} width={60} height={22} rx={11} fill={COLORS.skinShade} />
					</g>

					{/* Front arm */}
					<g opacity={looseOpacity}>
						{arm(pose.frontArm + armSwing, frontShoulder, shirt, pose.frontArm < -120)}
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
						<path
							d={
								isCalm
									? 'M -99 -14 C -104 -118 104 -118 99 -14 C 72 -60 -50 -66 -99 -14 Z'
									: 'M -103 -4 C -110 -124 110 -124 103 -4 C 80 -70 -40 -78 -103 -4 Z'
							}
							fill={hair}
						/>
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
