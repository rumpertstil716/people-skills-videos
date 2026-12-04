import {loadFont} from '@remotion/google-fonts/Inter';

export const {fontFamily: FONT} = loadFont('normal', {
	weights: ['500', '700', '800', '900'],
	subsets: ['latin'],
});

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;

export const COLORS = {
	bgTop: '#15161C',
	bgBottom: '#0E0F13',
	text: '#FFFFFF',
	muted: '#A7ABB8',
	wrong: '#FF4D4F',
	right: '#36D399',
	accent: '#FFB020',
	ink: '#15161C',
	bubble: '#F7F4EE',
	skin: '#F2C9A5',
	skinShade: '#E2B48E',
	calmShirt: '#3B82F6',
	calmShirtShade: '#2F68C4',
	otherShirt: '#F97316',
	otherShirtShade: '#C95C12',
	calmHair: '#2B2118',
	otherHair: '#4A2E1F',
};

// Where the two characters stand (centre x of each character) and the top of their artwork.
export const STAGE = {
	calmX: 290,
	otherX: 790,
	characterTop: 930,
	characterWidth: 430,
	characterHeight: 669,
	// Bubbles sit above the heads; their bottom edge is at this y.
	bubbleBottom: 950,
	calmBubbleX: 390,
	otherBubbleX: 690,
	captionTop: 1520,
};
