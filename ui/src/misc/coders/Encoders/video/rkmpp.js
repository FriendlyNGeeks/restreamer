import React from 'react';
import Grid from '@mui/material/Grid';
import Video from '../../settings/Video';

// RKMPP uses its own rate control options, rather than x264/VAAPI presets.
export function createEncoder(coder, codec, name) {
	const init = (settings = {}) => ({ bitrate: '4096', fps: '30', gop: '2', fps_mode: 'cfr', ...settings });
	const mapping = (settings) => {
		const local = [
			'-codec:v',
			coder,
			'-rc_mode',
			'CBR',
			'-b:v',
			`${settings.bitrate}k`,
			'-r',
			`${settings.fps}`,
			'-pix_fmt',
			'nv12',
			'-fps_mode',
			settings.fps_mode,
		];
		if (settings.gop !== 'auto') {
			local.push('-g', `${Math.round(Number(settings.fps) * Number(settings.gop))}`);
		}
		return { global: [], local, filter: [] };
	};
	function Coder({ settings: initialSettings, onChange }) {
		const settings = init(initialSettings);
		const update = (key) => (event) => {
			const next = { ...settings, [key]: event.target.value };
			onChange(next, mapping(next), false);
		};
		React.useEffect(() => {
			onChange(settings, mapping(settings), true);
			// eslint-disable-next-line react-hooks/exhaustive-deps
		}, []);
		return (
			<Grid container spacing={2}>
				<Grid item xs={12}>
					<Video.Bitrate value={settings.bitrate} onChange={update('bitrate')} allowCustom />
				</Grid>
				<Grid item xs={12} md={6}>
					<Video.Framerate value={settings.fps} onChange={update('fps')} allowCustom />
				</Grid>
				<Grid item xs={12} md={6}>
					<Video.GOP value={settings.gop} onChange={update('gop')} allowAuto allowCustom />
				</Grid>
				<Grid item xs={12}>
					<Video.FpsMode value={settings.fps_mode} onChange={update('fps_mode')} />
				</Grid>
			</Grid>
		);
	}
	Coder.defaultProps = { settings: {}, onChange: () => {} };
	return {
		coder,
		codec,
		name,
		type: 'video',
		hwaccel: true,
		component: Coder,
		summarize: (settings) => `${name}, ${settings.bitrate} kbit/s, ${settings.fps} FPS`,
		defaults: () => {
			const settings = init();
			return { settings, mapping: mapping(settings) };
		},
	};
}
