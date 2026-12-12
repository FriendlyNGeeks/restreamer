import React from 'react';
import { render } from '../../utils/testing';
import Progress from './Progress';

test('does not mark a 60 fps stream red when catching up faster than real time', () => {
	const { getByText } = render(<Progress progress={{ time: 120, fps: 60, speed: 1.1, bitrate: 4000 }} />);
	expect(getByText('FPS').parentElement).toHaveStyle({ backgroundColor: 'rgb(77, 77, 77)' });
});

test('marks a stream that cannot sustain real time red', () => {
	const { getByText } = render(<Progress progress={{ time: 120, fps: 60, speed: 0.8, bitrate: 4000 }} />);
	expect(getByText('FPS').parentElement).toHaveStyle({ backgroundColor: 'rgb(193, 39, 45)' });
});
