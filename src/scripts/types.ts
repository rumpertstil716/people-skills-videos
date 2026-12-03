// One data file per video. Copy video1.ts, change the scenes, register it in scripts/index.ts.

export type Pose =
	| 'neutral'
	| 'relaxed'
	| 'smiling'
	| 'tense'
	| 'pointing'
	| 'raisedPalm'
	| 'armsCrossed'
	| 'nodding'
	| 'angry';

export type Mood = 'neutral' | 'tense' | 'angry' | 'happy' | 'soft' | 'thinking';

export type Speaker = 'calm' | 'other';

export type CharacterState = {
	pose: Pose;
	mood: Mood;
	/** Default true. */
	visible?: boolean;
};

export type BubbleKind = 'neutral' | 'wrong' | 'right';

export type Bubble = {
	from: Speaker;
	text: string;
	kind?: BubbleKind;
	/** Seconds after the scene starts. */
	at?: number;
	/** Show a "..." thinking bubble for this many seconds before the text. */
	thinkingFor?: number;
	/** Words drawn in the wrong-move red, e.g. ["ALWAYS"]. */
	emphasis?: string[];
};

export type Label = {
	kind: 'wrong' | 'right' | 'accent';
	text: string;
	at?: number;
};

export type Headline = {
	text: string;
	color?: string;
	/** Font size in px. Default 96. */
	size?: number;
	at?: number;
	/** One word with a coloured marker wiped behind it. */
	highlight?: {word: string; color: string};
};

export type Slam = {
	text: string;
	at: number;
	color?: string;
	/** Font size in px. Default 150. */
	size?: number;
};

export type Scene = {
	/** Start time in seconds from the start of the video. */
	start: number;
	label?: Label;
	badge?: {value: number; at?: number};
	headlines?: Headline[];
	bubble?: Bubble;
	slam?: Slam;
	calm: CharacterState;
	other: CharacterState;
};

export type CaptionWord = {
	text: string;
	startMs: number;
	endMs: number;
};

export type AudioTrack = {
	/** File name inside /public. */
	file: string;
	/** Where scripts/fetch-audio.mjs downloads it from. */
	url?: string;
	volume?: number;
};

export type VideoScript = {
	/** Composition id shown in Remotion Studio (letters and numbers only). */
	id: string;
	title: string;
	durationSeconds: number;
	voiceover: AudioTrack;
	music?: AudioTrack;
	scenes: Scene[];
	captions: CaptionWord[];
};
