import { sourceAddress } from './sourceAddress';

const source = { type: 'network', settings: { mode: 'push', push: { type: 'rtmp' } } };
const internal = 'rtmp://localhost:1935/channel.stream?token=test-token';

test('shows the advertised IP and explicit RTMP port without changing the internal URL', () => {
	expect(sourceAddress(source, internal, { rtmp: { host: '192.168.5.158' } })).toBe('rtmp://192.168.5.158:1935/channel.stream/test-token');
	expect(internal).toBe('rtmp://localhost:1935/channel.stream?token=test-token');
});

test('preserves configured RTMP ports and TLS', () => {
	expect(sourceAddress(source, internal, { rtmp: { host: 'stream.example:443', secure: true } })).toBe(
		'rtmps://stream.example:443/channel.stream/test-token',
	);
});

test('does not rewrite a user-supplied pull URL', () => {
	expect(sourceAddress({ ...source, settings: { mode: 'pull' } }, internal, { rtmp: { host: '192.168.5.158' } })).toBe(internal);
});
