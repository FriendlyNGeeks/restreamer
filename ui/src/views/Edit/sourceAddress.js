// Keep FFmpeg's loopback ingest URL intact. Only the source summary shows the
// externally advertised publisher URL for a stream pushed into this server.
export function sourceAddress(source, address, network = {}) {
	if (source?.type !== 'network' || source.settings?.mode !== 'push' || source.settings?.push?.type !== 'rtmp' || !network.rtmp?.host) return address;
	try {
		const internal = new URL(address);
		if (!['localhost', '127.0.0.1', '[::1]'].includes(internal.hostname)) return address;
		const scheme = network.rtmp.secure ? 'rtmps' : 'rtmp';
		const publicURL = new URL(`${scheme}://${network.rtmp.host}`);
		if (!publicURL.port) publicURL.port = network.rtmp.secure ? '1936' : '1935';
		publicURL.pathname = internal.pathname;
		const token = internal.searchParams.get('token');
		if (token) publicURL.pathname += '/' + encodeURIComponent(token);
		return publicURL.toString();
	} catch {
		return address;
	}
}
