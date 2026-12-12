package skills

import "testing"

func TestLegacyAndFFmpeg7Formats(t *testing.T) {
	for _, data := range []string{" DE flv FLV (Flash Video)\n DE hls Apple HTTP Live Streaming", " DE  flv FLV (Flash Video)\n DE  hls Apple HTTP Live Streaming"} {
		formats := parseFormats([]byte(data))
		if len(formats.Muxers) != 2 || len(formats.Demuxers) != 2 || formats.Muxers[0].Id != "flv" || formats.Muxers[1].Id != "hls" {
			t.Fatalf("missing publication formats for %q: %+v", data, formats)
		}
	}
}

func TestFFmpeg7DeviceFlag(t *testing.T) {
	formats := parseFormats([]byte(" D d lavfi Libavfilter virtual input device\n"))
	if len(formats.Demuxers) != 1 || formats.Demuxers[0].Id != "lavfi" {
		t.Fatalf("device flag was not recognized: %+v", formats)
	}
}
