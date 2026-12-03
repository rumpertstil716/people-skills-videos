import {COLORS} from '../theme';
import type {VideoScript} from './types';
import captions from './video2.captions.json';

export const video2: VideoScript = {
	id: 'TwoMinuteGymRule',
	title: "You Don't Need Motivation (The 2-Minute Rule)",
	durationSeconds: 34.4,
	voiceover: {file: 'video2-voiceover.mp3', volume: 1},
	music: {
		file: 'video1-music.mp3',
		url: 'https://ai-music-tracks.s3.us-east-1.amazonaws.com/66aa428f-a186-4de8-bff6-c72483534524/75b11eb4-4b34-4d5b-a31b-61d1c2d409e9.mp3',
		volume: 0.13,
	},
	captions,
	scenes: [
		{
			start: 0,
			headlines: [{text: 'Be honest.', size: 120, at: 0}],
			bubble: {from: 'calm', text: "I'll start the gym next week.", at: 1.5},
			calm: {pose: 'relaxed', mood: 'tense'},
			other: {pose: 'armsCrossed', mood: 'neutral'},
		},
		{
			start: 4.51,
			headlines: [{text: 'Waiting to feel motivated?', size: 88, at: 0}],
			slam: {text: 'THE TRAP', at: 1.4},
			calm: {pose: 'neutral', mood: 'thinking'},
			other: {pose: 'armsCrossed', mood: 'neutral'},
		},
		{
			start: 7.77,
			headlines: [
				{text: 'Motivation shows up', size: 88, at: 0},
				{text: 'AFTER you start.', size: 104, at: 1.2, highlight: {word: 'AFTER', color: COLORS.accent}},
			],
			calm: {pose: 'neutral', mood: 'soft'},
			other: {pose: 'nodding', mood: 'soft'},
		},
		{
			start: 12.11,
			label: {kind: 'accent', text: 'THE 2-MINUTE RULE'},
			headlines: [
				{text: 'Not a whole workout.', size: 80, color: COLORS.muted, at: 0.2},
				{text: 'Just 2 minutes.', size: 104, at: 1.6},
			],
			calm: {pose: 'relaxed', mood: 'soft'},
			other: {pose: 'smiling', mood: 'happy'},
		},
		{
			start: 16.15,
			label: {kind: 'right', text: 'TRY THIS'},
			badge: {value: 1, at: 0},
			bubble: {from: 'other', kind: 'right', text: 'Put your shoes on.', at: 0.2},
			calm: {pose: 'neutral', mood: 'soft'},
			other: {pose: 'pointing', mood: 'happy'},
		},
		{
			start: 17.76,
			label: {kind: 'right', text: 'TRY THIS'},
			badge: {value: 2, at: 0},
			bubble: {from: 'other', kind: 'right', text: 'Drive there. Just walk in.', at: 0.2},
			calm: {pose: 'nodding', mood: 'soft'},
			other: {pose: 'raisedPalm', mood: 'happy'},
		},
		{
			start: 20.05,
			label: {kind: 'right', text: 'TRY THIS'},
			badge: {value: 3, at: 0},
			bubble: {from: 'other', kind: 'right', text: 'Still want to leave after 10 minutes? Leave.', at: 0.3},
			calm: {pose: 'neutral', mood: 'thinking'},
			other: {pose: 'relaxed', mood: 'soft'},
		},
		{
			start: 23.59,
			slam: {text: 'You almost never will.', at: 0.05, color: COLORS.right, size: 110},
			calm: {pose: 'smiling', mood: 'happy'},
			other: {pose: 'nodding', mood: 'happy'},
		},
		{
			start: 25.3,
			headlines: [
				{text: "Discipline isn't a feeling.", size: 88, at: 0},
				{text: "It's a decision.", size: 104, color: COLORS.accent, at: 1.6},
			],
			calm: {pose: 'raisedPalm', mood: 'soft'},
			other: {pose: 'nodding', mood: 'soft'},
		},
		{
			start: 30.07,
			label: {kind: 'accent', text: 'YOUR TURN'},
			headlines: [
				{text: "What's the 2-minute version of your goal?", size: 78, at: 0.2},
				{text: 'Tell me in the comments 👇', size: 54, color: COLORS.muted, at: 1.3},
			],
			calm: {pose: 'nodding', mood: 'happy'},
			other: {pose: 'smiling', mood: 'happy'},
		},
	],
};
