import React from 'react';
import {Composition} from 'remotion';
import {Episode} from './Episode';
import {VIDEOS} from './scripts';
import {FPS, HEIGHT, WIDTH} from './theme';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			{VIDEOS.map((video) => (
				<Composition
					key={video.id}
					id={video.id}
					component={Episode}
					durationInFrames={Math.ceil(video.durationSeconds * FPS)}
					fps={FPS}
					width={WIDTH}
					height={HEIGHT}
					defaultProps={{script: video}}
				/>
			))}
		</>
	);
};
