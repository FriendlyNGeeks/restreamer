import Services from './Services';
import { checkServiceRequirements } from './helper';

const skills = {
	ffmpeg: { version: '7.1.4', version_major: 7 },
	protocols: { output: ['rtmp', 'rtmps', 'https', 'srt', 'udp'] },
	formats: { muxers: ['flv', 'hls', 'mpegts'] },
	sinks: {},
	codecs: { audio: { aac: ['aac'] }, video: { h264: ['h264_rkmpp'] } },
};

test.each(['youtube', 'twitch', 'facebook', 'restream'])('%s is compatible with FFmpeg 7 RTMP/HLS and H.264/AAC', (id) => {
	expect(checkServiceRequirements(Services.Get(id).requires, skills)).toBe(true);
});

test('does not advertise publishing when FFmpeg format discovery is empty', () => {
	expect(checkServiceRequirements(Services.Get('youtube').requires, { ...skills, formats: { muxers: [] } })).toBe(false);
});
