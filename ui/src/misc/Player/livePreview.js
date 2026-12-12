export function followLivePreview(player) {
	const follow = () => {
		if (player.paused() || player.seeking() || player.duration() !== Infinity) return;
		const buffered = player.buffered();
		if (!buffered.length) return;
		const end = buffered.end(buffered.length - 1);
		// Internal monitoring should recover after buffering rather than retain
		// an ever-growing delay. Leave two seconds of downloaded media ahead.
		if (end - player.currentTime() > 6) player.currentTime(Math.max(buffered.start(buffered.length - 1), end - 2));
	};
	player.on('progress', follow);
	player.on('playing', follow);
	return () => {
		player.off('progress', follow);
		player.off('playing', follow);
	};
}
