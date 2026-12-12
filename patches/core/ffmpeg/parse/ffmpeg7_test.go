package parse

import "testing"

func TestSeverityPrefixedFFmpeg7Progress(t *testing.T) {
	for _, prefix := range []string{"", "[info] "} {
		p := New(Config{LogLines: 20}).(*parser)
		p.prelude.done = true
		p.Parse(prefix + "frame= 120 fps=60 q=-1.0 size=N/A time=00:00:02.00 bitrate=N/A speed=1.00x")
		progress := p.Progress()
		if progress.Frame != 120 || progress.Time != 2 || progress.Speed != 1 {
			t.Fatalf("progress not recognized for %q: %+v", prefix, progress)
		}
	}
}
