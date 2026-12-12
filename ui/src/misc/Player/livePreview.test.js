import { followLivePreview } from './livePreview';

function preview(overrides = {}) {
	return {
		paused: () => false,
		seeking: () => false,
		duration: () => Infinity,
		buffered: () => ({ length: 1, start: () => 0, end: () => 30 }),
		currentTime: jest.fn(() => 10),
		on: jest.fn(),
		off: jest.fn(),
		...overrides,
	};
}

test('recovers a live preview that has fallen behind without seeking past downloaded media', () => {
	const player = preview();
	followLivePreview(player);
	player.on.mock.calls[0][1]();
	expect(player.currentTime).toHaveBeenCalledWith(28);
});

test.each([{ paused: () => true }, { seeking: () => true }, { duration: () => 120 }])('respects paused, seeking, and on-demand playback', (overrides) => {
	const player = preview(overrides);
	const cleanup = followLivePreview(player);
	player.on.mock.calls[0][1]();
	expect(player.currentTime).not.toHaveBeenCalledWith(expect.any(Number));
	cleanup();
	expect(player.off).toHaveBeenCalledTimes(2);
});
