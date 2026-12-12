package main

import (
	"testing"

	"github.com/datarhei/core/v16/log"
	"github.com/datarhei/core/v16/restream/app"
)

func TestFFmpeg7Migration(t *testing.T) {
	for _, version := range []string{"^4.4.1", "^5.1.2", "^6.1.1", "^7.1.4"} {
		t.Run(version, func(t *testing.T) {
			config := &app.Config{FFVersion: version}
			migrated, err := migrateProcessConfig(log.New("test"), config, "7.1.4")
			if err != nil {
				t.Fatal(err)
			}
			if config.FFVersion != "^7.1.4" || migrated != (version != "^7.1.4") {
				t.Fatalf("unexpected migration: version=%s migrated=%v", config.FFVersion, migrated)
			}
		})
	}
}

func TestRejectUnvalidatedFFmpeg8(t *testing.T) {
	config := &app.Config{FFVersion: "^7.1.4"}
	if _, err := migrateProcessConfig(log.New("test"), config, "8.0.0"); err == nil {
		t.Fatal("FFmpeg 8 must not be silently accepted")
	}
}
