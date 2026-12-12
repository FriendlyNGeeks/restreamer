# Restreamer with FFmpeg 7.1.4 and Rockchip RKMPP

This ARM64 variant bundles the UI source from `ui/`, the existing Restreamer
2.12.0/Core 16.16.0 binaries, and Jellyfin FFmpeg 7.1.4-3 on Debian Bookworm.
The FFmpeg package checksum and original Restreamer image digest are pinned
in `Dockerfile.rkmpp`.
The startup `ffmigrate` helper is rebuilt from the deployed Core commit with
its target-version ceiling extended to FFmpeg 7. Tests cover migration from
versions 4, 5, and 6 and restarting processes already saved with version 7.
This prevents a startup failure once channels have been saved. The Core
server is also rebuilt with compatibility fixes for FFmpeg 7's extra format
column and severity-prefixed progress. Without those fixes publication
services appear incompatible and live streams can be restarted as stale.

The internal preview automatically catches up when it falls more than six
seconds behind downloaded media. Pausing, seeking, public players, and VOD
playback are respected. FPS warnings no longer treat faster-than-real-time
catch-up as an error, and the speed is shown on hover.

Source summaries and copied publisher URLs use the advertised host and
explicit RTMP port; FFmpeg continues reading the server through loopback.

The UI accepts FFmpeg 7.1.4 patch releases and keeps the source editors
available for that version. It adds **H.264 (Rockchip RKMPP)** and
**H.265 (Rockchip RKMPP)** encoder controls, shown only when Core advertises
the respective encoder. These set RKMPP rate control, bitrate, framerate,
keyframe interval, and NV12 pixel format without x264 presets.
Existing FFmpeg 5.1 and 6.1 support remains available.

## Build and test

```sh
cd ui
npm ci --legacy-peer-deps
npm run test-ci -- --runInBand
cd ..
docker build --platform linux/arm64 -f Dockerfile.rkmpp \
  -t friendlyngeeks/restreamer:rkmpp-ffmpeg7.1.4 .
```

The normal upstream `Dockerfile` is retained; use `Dockerfile.rkmpp` for
this variant. See `ui/UPSTREAM.md` for provenance.

## Deploy

`compose.rkmpp.yaml` expects an RK3588/RK3588S vendor kernel and these
devices in the Docker host, including inside an enclosing LXC:

```text
/dev/mpp_service
/dev/rga
/dev/dma_heap/system
/dev/dri/renderD128
/dev/dri/card0
```

MPP needs `card0` for DRM buffer allocation. On ZeroSol these devices are
mapped into unprivileged LXC 158 by Proxmox `dev0` through `dev4`, with
container UID/GID 0 and mode 0660. Docker runs without privileged mode.
Compose also mounts the board's device tree read-only and uses
`systempaths=unconfined` so Docker does not mask that metadata. MPP needs
the chip identity for HEVC initialization. This removes Docker's default
system-path masks; the enclosing LXC remains unprivileged, and the device
tree bind mount remains read-only.
The mapping of DRM nodes is board-specific; verify it before deploying
this Compose file on another host.

```sh
docker compose -f compose.rkmpp.yaml pull
docker compose -f compose.rkmpp.yaml up -d
```

The UI is at `http://HOST:8081/ui/`. In the channel's video encoding settings,
select H.264 or H.265 and the Rockchip RKMPP hardware encoder. Stream copy
does not encode, and libx264/libx265 use the CPU.

Set `HOST_IP` in Portainer's stack environment variables, or copy
`.env.rkmpp.example` to `.env` next to the Compose file. It defaults to
ZeroSol's `192.168.5.158`. Compose passes this value as `CORE_HOST_NAME` and
sets `CORE_HOST_AUTO=false`, so stream URLs use the intended address rather
than the automatically detected WAN IP. This setting is supplied by the
stack and is therefore read-only in the UI's **Settings → Network → Address**
section. Keep the value as a hostname or IP, without a protocol or port.
RTMP is published on its normal port 1935, with port 80 retained as an alias.

This image supports ARM64 only. CUDA listed by FFmpeg does not imply NVIDIA
hardware is available on Rockchip. The FFmpeg build does not carry datarhei's
extra per-stream telemetry patches; ordinary aggregate progress is supported.
