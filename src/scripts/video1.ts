import {COLORS} from '../theme';
import type {VideoScript} from './types';
import captions from './video1.captions.json';

export const video1: VideoScript = {
	id: 'StopDefendingYourself',
	title: 'Stop Defending Yourself (Say This Instead)',
	durationSeconds: 32.8,
	voiceover: {
		file: 'video1-voiceover.mp3',
		url: 'https://assets.vidiq.com/voiceovers/66aa428f-a186-4de8-bff6-c72483534524/65a4126d-d314-45af-ab29-2890107ab1d9.mp3',
		volume: 1,
	},
	music: {
		file: 'video1-music.mp3',
		url: 'https://ai-music-tracks.s3.us-east-1.amazonaws.com/66aa428f-a186-4de8-bff6-c72483534524/75b11eb4-4b34-4d5b-a31b-61d1c2d409e9.mp3',
		volume: 0.15,
	},
	captions,
	scenes: [
		{
			// Hook
			start: 0,
			headlines: [
				{text: 'STOP', size: 300, color: COLORS.wrong, at: 0},
				{text: 'defending yourself.', size: 96, at: 0.5},
			],
			calm: {pose: 'tense', mood: 'tense'},
			other: {pose: 'neutral', mood: 'neutral', visible: false},
		},
		{
			start: 4.28,
			headlines: [{text: 'Someone says:', size: 64, color: COLORS.muted, at: 0}],
			bubble: {
				from: 'other',
				text: "You're ALWAYS late.",
				emphasis: ['ALWAYS'],
				at: 0.35,
			},
			calm: {pose: 'tense', mood: 'tense'},
			other: {pose: 'pointing', mood: 'angry'},
		},
		{
			start: 6.97,
			label: {kind: 'wrong', text: 'WHAT MOST PEOPLE DO'},
			bubble: {
				from: 'calm',
				kind: 'wrong',
				text: "That's not true, traffic was crazy—",
				at: 0.4,
			},
			slam: {text: 'ARGUMENT', at: 3.6},
			calm: {pose: 'angry', mood: 'angry'},
			other: {pose: 'armsCrossed', mood: 'angry'},
		},
		{
			start: 12.85,
			label: {kind: 'right', text: 'TRY THIS INSTEAD'},
			badge: {value: 1, at: 1.1},
			bubble: {
				from: 'calm',
				kind: 'right',
				text: 'You might be right. What made you notice?',
				at: 1.8,
			},
			calm: {pose: 'relaxed', mood: 'soft'},
			other: {pose: 'neutral', mood: 'soft'},
		},
		{
			start: 18.18,
			label: {kind: 'right', text: 'TRY THIS INSTEAD'},
			badge: {value: 2, at: 0},
			bubble: {
				from: 'calm',
				kind: 'right',
				text: "Fair. Here's what I'll do differently.",
				at: 0.5,
			},
			calm: {pose: 'raisedPalm', mood: 'soft'},
			other: {pose: 'nodding', mood: 'soft'},
		},
		{
			start: 21.66,
			label: {kind: 'right', text: 'TRY THIS INSTEAD'},
			badge: {value: 3, at: 0},
			bubble: {
				from: 'calm',
				kind: 'right',
				text: 'Is that how it came across?',
				at: 0.5,
				thinkingFor: 1.9,
			},
			calm: {pose: 'neutral', mood: 'thinking'},
			other: {pose: 'neutral', mood: 'soft'},
		},
		{
			start: 26.57,
			headlines: [
				{
					text: 'Calm beats clever.',
					size: 112,
					at: 0,
					highlight: {word: 'Calm', color: COLORS.accent},
				},
				{text: 'Every single time.', size: 60, color: COLORS.muted, at: 1.4},
			],
			calm: {pose: 'smiling', mood: 'happy'},
			other: {pose: 'smiling', mood: 'happy'},
		},
		{
			start: 30.04,
			label: {kind: 'accent', text: 'FOLLOW'},
			headlines: [{text: 'One people skill a day.', size: 90, at: 0.25}],
			calm: {pose: 'nodding', mood: 'happy'},
			other: {pose: 'smiling', mood: 'happy'},
		},
	],
};
