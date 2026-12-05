import {COLORS} from '../theme';
import type {VideoScript} from './types';
import captions from './video5.captions.json';

const hidden = {pose: 'neutral', mood: 'neutral', visible: false} as const;

export const video5: VideoScript = {
	id: 'LearnedTooLate',
	title: '7 things I learned too late',
	durationSeconds: 64.9,
	voiceover: {file: 'video5-mix.mp3', volume: 1},
	captions,
	scenes: [
		// hook
		{
			start: 0,
			bg: 'spotlight',
			camera: 'slowZoom',
			headlines: [
				{text: '7 things', size: 170, color: COLORS.accent, at: 0},
				{text: 'I learned too late', size: 92, at: 0},
				{text: '#7 still hurts.', size: 64, color: COLORS.muted, at: 2.8},
			],
			calm: {pose: 'neutral', mood: 'thinking'},
			other: hidden,
		},
		// 1 someday
		{
			start: 5.74,
			bg: 'plain',
			flash: true,
			badge: {value: 1, at: 0},
			bubble: {from: 'calm', text: 'Someday… 🤷', kind: 'neutral', at: 1.0},
			calm: {pose: 'armsCrossed', mood: 'thinking'},
			other: hidden,
		},
		{
			start: 9.28,
			bg: 'plain',
			camera: 'punch',
			badge: {value: 1, at: -5},
			slam: {text: 'PICK A DATE.', at: 0.05, color: COLORS.right, size: 130},
			calm: {pose: 'pointing', mood: 'happy'},
			other: hidden,
		},
		// 2 mornings
		{
			start: 11.66,
			bg: 'bedroom',
			clock: '7:00 AM',
			flash: true,
			badge: {value: 2, at: 0},
			calm: {pose: 'holdPhone', mood: 'tense', prop: 'phone'},
			other: hidden,
		},
		{
			start: 15.7,
			bg: 'bedroom',
			clock: '7:04 AM',
			camera: 'punch',
			badge: {value: 2, at: -5},
			slam: {text: 'PHONE DOWN.', at: 0.6, color: COLORS.accent, size: 120},
			calm: {pose: 'relaxed', mood: 'soft'},
			other: hidden,
		},
		// 3 busy vs full
		{
			start: 17.4,
			bg: 'plain',
			flash: true,
			badge: {value: 3, at: 0},
			bubble: {from: 'calm', text: 'Inbox: 0 ✅', kind: 'neutral', at: 2.9},
			calm: {pose: 'smiling', mood: 'happy'},
			other: hidden,
		},
		{
			start: 21.68,
			bg: 'plain',
			camera: 'punch',
			badge: {value: 3, at: -5},
			slam: {text: 'BUSY ≠ FULL', at: 1.6, color: COLORS.wrong, size: 100},
			calm: {pose: 'neutral', mood: 'thinking'},
			other: hidden,
		},
		// 4 say no
		{
			start: 24.83,
			bg: 'plain',
			flash: true,
			badge: {value: 4, at: 0},
			bubble: {from: 'other', text: 'Friday night? 🎉', kind: 'neutral', at: 0.5},
			calm: {pose: 'neutral', mood: 'tense'},
			other: {pose: 'pointing', mood: 'happy'},
		},
		{
			start: 26.35,
			bg: 'plain',
			camera: 'punch',
			badge: {value: 4, at: -5},
			bubble: {from: 'calm', text: "Can't make it. Have fun!", kind: 'right', at: 0.1},
			calm: {pose: 'raisedPalm', mood: 'soft'},
			other: {pose: 'nodding', mood: 'happy'},
		},
		// 5 body
		{
			start: 30.36,
			bg: 'gym',
			flash: true,
			badge: {value: 5, at: 0},
			calm: {pose: 'lift', mood: 'tense', prop: 'dumbbell', muscle: 0.25},
			other: hidden,
		},
		{
			start: 34.5,
			bg: 'gym',
			camera: 'punch',
			badge: {value: 5, at: -5},
			slam: {text: 'KNEES AT 70 👀', at: 0.4, color: COLORS.accent, size: 110},
			calm: {pose: 'flex', mood: 'happy', muscle: 0.55},
			other: hidden,
		},
		// 6 call the friend
		{
			start: 37.29,
			bg: 'plain',
			flash: true,
			badge: {value: 6, at: 0},
			calm: {pose: 'holdPhone', mood: 'thinking', prop: 'phone'},
			other: hidden,
		},
		{
			start: 41.75,
			bg: 'plain',
			camera: 'punch',
			badge: {value: 6, at: -5},
			bubble: {from: 'other', text: "Bro!! It's been forever 😭", kind: 'right', at: 0.3},
			calm: {pose: 'holdPhone', mood: 'happy', prop: 'phone'},
			other: {pose: 'smiling', mood: 'happy'},
		},
		// 7 parents
		{
			start: 43.85,
			bg: 'sunrise',
			camera: 'slowZoom',
			flash: true,
			badge: {value: 7, at: 0},
			calm: {pose: 'smiling', mood: 'soft'},
			other: hidden,
		},
		{
			start: 48.6,
			bg: 'sunrise',
			camera: 'slowZoom',
			badge: {value: 7, at: -5},
			bubble: {from: 'calm', text: 'What were you like at my age?', kind: 'neutral', at: 0.1},
			calm: {pose: 'relaxed', mood: 'soft'},
			other: {pose: 'smiling', mood: 'happy'},
		},
		// the drop
		{
			start: 51.42,
			bg: 'stage',
			headlines: [
				{text: "They won't always be", size: 84, at: 0.05},
				{text: 'one call away.', size: 84, at: 1.1},
			],
			calm: {pose: 'neutral', mood: 'thinking'},
			other: hidden,
		},
		// the payoff
		{
			start: 55.19,
			bg: 'sunrise',
			camera: 'slowZoom',
			headlines: [{text: "You don't need all 7.", size: 84, at: 0.1}],
			burst: {text: 'JUST ONE.', at: 1.7},
			calm: {pose: 'flex', mood: 'happy'},
			other: hidden,
		},
		// CTA
		{
			start: 60.19,
			bg: 'spotlight',
			headlines: [{text: 'Which number is yours?', size: 84, at: 0}],
			slam: {text: 'COMMENT IT', at: 1.55, color: COLORS.accent, size: 120},
			calm: {pose: 'pointing', mood: 'happy'},
			other: hidden,
		},
		// cover frame (Buffer thumbnailOffset ~64.5 s)
		{
			start: 64.1,
			bg: 'spotlight',
			headlineTop: 330,
			headlines: [
				{text: '7 things', size: 170, color: COLORS.accent, at: 0},
				{text: 'I learned', size: 120, at: 0},
				{text: 'too late.', size: 120, at: 0},
			],
			calm: {pose: 'neutral', mood: 'thinking'},
			other: hidden,
		},
	],
};
