# v0.3.2 development update

First preset narration moved from 6 seconds to 1 second. Removed fixed first-narration timestamps from the player and empty report/history state. T1/T2 studio shortcuts follow the first cue time. Existing audio assets and narration IDs are unchanged. Browser, audio, and screen-reader testing for this change is assigned to the user and has not been run by the developer.

# v0.3.1 development handoff

Development changes: repeated Help preserves the return screen; Escape closes Help and restores its trigger; closing details stops app speech; local-save receipts no longer imply a review service. Version markers updated to v0.3.1.

User instruction on 2026-12-06: development only; testing is owned by the user. No further automated browser tests are maintained or run for this iteration.

Before this instruction, a partial headless Edge run observed the app-only home, repeated Help return, playback of the original video, snapshot capture, stopping details audio, preserved watching position, local saving of an earlier-line report, and no horizontal overflow in the 390px player viewport. This was not a complete browser suite, audible review, screen-reader test, or user acceptance.

Pending user verification: Help from each screen; close-details audio; report success/failure and return; desktop/mobile layouts; media alignment; keyboard and actual screen-reader operation.

## Previous v0.3 record (from the supplied handoff)

Passed: JS syntax, Python compile, local HTTP server startup, default presentation class and inline hide rule, versioned JS/CSS loading, no-cache headers on HTML/JS/CSS, studio URL response, byte-range response.

Actual browser rendering, original audio/video and system screen readers have not been tested in this environment. v0.3 changes cache handling and display-mode initialization; previous media/state fixes remain.
