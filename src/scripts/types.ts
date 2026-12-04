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
	| 'angry'
	| 'holdPhone'
	| 'lift'
	| 'flex';

export type Mood = 'neutral' | 'tense' | 'angry' | 'happy' | 'soft' | 'thinking';

export type Speaker = 'calm' | 'other';

export type CharacterState = {
	pose: Pose;
	mood: Mood;
	/** Default true. */
	visible?: boolean;
	/** 0 = skinny, 1 = jacked. Blends between scenes. */
	muscle?: number;
	/** Something held in the front hand. */
	prop?: 'phone' | 'dumbbell';
};

export type BackgroundKind = 'plain' | 'bedroom' | 'gym' | 'sunrise' | 'game' | 'spotlight' | 'stage';

export type Hud = {
	level: number;
	/** XP bar fill 0..1 at the end of the fill animation. */
	xp: number;
	/** XP bar fill at the start of the scene (defaults to xp). */
	from?: number;
	fillAt?: number;
};

export type SfxKind = 'whoosh' | 'hit' | 'levelup' | 'pop' | 'xp';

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
	/** override headline block top (px); covers use ~330 so text survives the 3:4 grid crop */
	headlineTop?: number;
	badge?: {value: number; at?: number};
	headlines?: Headline[];
	bubble?: Bubble;
	slam?: Slam;
	calm: CharacterState;
	other: CharacterState;
	bg?: BackgroundKind;
	/** Text on the bedroom clock, e.g. "2:00 AM". */
	clock?: string;
	hud?: Hud;
	xp?: {text: string; at: number; who?: Speaker};
	burst?: {text: string; at: number};
	camera?: 'punch' | 'shake' | 'slowZoom';
	flash?: boolean;
	sfx?: {kind: SfxKind; at: number; volume?: number}[];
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
