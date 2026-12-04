import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {CaptionWord} from '../scripts/types';
import {COLORS, FONT, STAGE} from '../theme';

const MAX_WORDS_PER_PAGE = 4;

type Page = {words: CaptionWord[]; startMs: number; endMs: number};

const toPages = (words: CaptionWord[]): Page[] => {
	const pages: Page[] = [];
	let current: CaptionWord[] = [];
	const flush = () => {
		if (current.length > 0) {
			pages.push({words: current, startMs: current[0].startMs, endMs: current[current.length - 1].endMs});
			current = [];
		}
	};
	words.forEach((word, i) => {
		const prev = words[i - 1];
		if (prev && (word.startMs - prev.endMs > 300 || /[.?!:]$/.test(prev.text))) {
			flush();
		}
		current.push(word);
		if (current.length >= MAX_WORDS_PER_PAGE) {
			// never end a page on a dangling short word ("a", "the", "to"...): carry it to the next page
			const last = current[current.length - 1];
			if (current.length > 1 && /^(a|an|the|to|of|and|for|in|on|at|my|your|is|be)$/i.test(last.text)) {
				current.pop();
				flush();
				current.push(last);
			} else {
				flush();
			}
		}
	});
	flush();
	return pages;
};

export const Captions: React.FC<{words: CaptionWord[]}> = ({words}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pages = useMemo(() => toPages(words), [words]);
	const ms = (frame / fps) * 1000;

	// Keep a page on screen until the next one starts, so captions don't flicker in pauses.
	const pageIndex = pages.findIndex((p, i) => ms >= p.startMs && ms < (pages[i + 1]?.startMs ?? p.endMs + 400));
	if (pageIndex === -1) {
		return null;
	}
	const page = pages[pageIndex];

	return (
		<div
			style={{
				position: 'absolute',
				top: STAGE.captionTop,
				left: 60,
				right: 60,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: '0 32px',
				fontFamily: FONT,
				fontWeight: 900,
				fontSize: 72,
				lineHeight: 1.15,
				textTransform: 'uppercase',
			}}
		>
			{page.words.map((word, i) => {
				const active = ms >= word.startMs && ms < word.endMs + 60;
				return (
					<span
						key={i}
						style={{
							color: active ? COLORS.accent : COLORS.text,
							transform: `scale(${active ? 1.08 : 1})`,
							WebkitTextStroke: `10px ${COLORS.bgBottom}`,
							paintOrder: 'stroke fill',
							textShadow: '0 6px 18px rgba(0,0,0,0.6)',
						}}
					>
						{word.text}
					</span>
				);
			})}
		</div>
	);
};
