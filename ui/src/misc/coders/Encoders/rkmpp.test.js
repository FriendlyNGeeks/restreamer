import { Video } from './index';

test.each([
	['h264', 'h264_rkmpp'],
	['hevc', 'hevc_rkmpp'],
])('offers %s RKMPP only when advertised by the backend', (codec, coder) => {
	expect(Video.GetCodersForCodec(codec, [coder], 'yes').map((entry) => entry.coder)).toEqual([coder]);
	expect(Video.GetCodersForCodec(codec, ['libx264'], 'yes')).toEqual([]);
	const { mapping } = Video.Get(coder).defaults();
	expect(mapping.local).toEqual(expect.arrayContaining(['-codec:v', coder, '-pix_fmt', 'nv12', '-g', '60']));
	expect(mapping.local).not.toContain('-preset:v');
});
