import satisfies from 'semver/functions/satisfies';
import { FFmpeg } from './version';
import Sources from './views/Edit/Sources';

test.each(['5.1.2', '6.1.1', '7.1.4'])('accepts supported FFmpeg %s', (version) => {
	expect(satisfies(version, FFmpeg)).toBe(true);
	for (const source of Sources.List()) {
		expect(satisfies(version, source.ffversion)).toBe(true);
	}
});

test.each(['6.0.1', '7.1.3', '8.0.0'])('does not promise unvalidated FFmpeg %s', (version) => {
	expect(satisfies(version, FFmpeg)).toBe(false);
});
