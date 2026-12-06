# Syncast v0.3.2 — earlier narration

The first preset narration now starts at 1 second; the second remains at 10 seconds. The app no longer announces a fixed waiting timestamp. The original cue6 ID and audio filename are retained for compatibility with existing assets and saved reports. T1/T2 studio shortcuts now start at 1 second. No browser, audio, or screen-reader testing was run for this change; user testing is pending.

## Previous navigation and speech changes

Changes from v0.3:
- Opening Help again while it is already open preserves the original return screen.
- Escape closes Help; returning restores focus to the Help control that opened it.
- Closing frame details stops its recording before returning to the paused video.
- Report receipts and newly saved records say Saved on this device, rather than implying a real review queue.
- Version markers and resource URLs identify v0.3.2.

Development and testing are separate responsibilities. User acceptance, audible media checks, and system screen-reader checks are performed by the user; these changes do not claim those checks have passed.

Back up your old code. Replace the four code files in the SAME folder as your assets/. Do not create a second prototype folder accidentally. Keep the assets folder.

Windows: stop the old server with Ctrl+C, then run `python serve.py --open`, or double-click start-demo.bat. The terminal must say Syncast v0.3.2 and print your intended project folder. If 8766 is busy, run `python serve.py --port 8767 --open`.

Verify the app footer says v0.3.2 and the home screen has Start watching. Open /?mode=studio only when you want the left task controls. The default HTML hides the studio even before JavaScript runs. CSS/JS requests are versioned, and this server disables caching of HTML/JS/CSS.

# Syncast — revised functional demo

## Install and run
1. Back up your original project.
2. Replace app.js, index.html, style.css, and serve.py with the files in this folder.
3. Keep your existing assets/ folder beside these files. No media is included in this patch.
4. Run `python3 serve.py` and open http://127.0.0.1:8766/ . Do not open index.html using file://.
5. If the browser caches an old version, refresh with the cache bypassed.

Required existing assets: tabletop.mp4, blue-cup.jpg, cue6.m4a, cue10.m4a, details.m4a.
The older paused.m4a, closed.m4a and submitted.m4a may remain; they are no longer auto-played.

## Display modes
- Default `/`: centered application only. Use this for projection and normal use.
- `/?mode=studio`: desktop explanation and T1/T2/T3 shortcuts. These are development conveniences.
- Normal use starts with Start watching at 00:00, paused. Demo shortcuts start paused at 00:01 (T1/T2) or 00:10 (T3). Press Resume playback explicitly.
- The phone outline is presentation framing, not a requirement for users. On narrow screens it becomes a normal responsive page. Page scrolling and browser zoom remain available.

## Target users and platform
Blind and low-vision short-video viewers. Responsive browser application. Desktop keyboard and screen-reader semantics are implemented. Actual VoiceOver/TalkBack/NVDA testing with the final media is still required; this package does not claim verified compatibility or a WCAG conformance level.

## Operating instructions
Help is always in the application header, and How to use Syncast is on the home screen.
Keyboard: Tab/Shift+Tab to move, Enter/Space to activate buttons, arrow keys in native radio groups. Escape closes details or cancels reporting. Heading focus marks page changes; closing details returns to Resume playback and canceling a report returns to the report entry.
Use the user's operating-system screen reader for control discovery. App speech is optional and separate from screen-reader speech. Turn App speech off to avoid duplicate audio when reading text with a screen reader. This does not silence the screen reader.
Video sound is a separate toggle and defaults off to preserve the original sample setting. When enabled, source sound is reduced during prerecorded descriptions and restored afterward.

## Supported flows
T1: Start watching, Resume playback, Turn visual narration on. Preset cues occur at 1 and 10 seconds.
T2: Hear frame details at any position, optionally replay the description, Close details, Resume playback. The exact pause position is preserved. A snapshot is captured from the actual video where permitted.
T3: Report narration issue, select a current or earlier available line, choose an issue, optionally add a note, Review report, Submit report, Return to video. The video stays paused at the original position and keeps the narration toggle. Cancel also preserves these settings. Before the first cue, reporting prompts the user to continue until a narration exists.
Reports are stored only in this browser (localStorage key syncast-final-reports). Nothing is sent to a reviewer. A failed local save shows a retry option.

## Important limits and media verification
- No AI vision service or real review backend is implemented.
- Frame imagery now reflects the real pause position, but the detailed description is still the original preset cup description. The page explicitly identifies it as a preset. Verify that it remains accurate throughout your own clip, or author time-segment descriptions and recordings before claiming current-frame description support.
- Automatically scheduled narrations wait for a currently playing app recording to finish instead of cutting it off. With long recordings they can lag the video; shorten/re-time the recordings locally. A new explicit user request can interrupt app speech. Video end and navigation stop outstanding speech.
- Audio summary and spoken Help use browser speech synthesis and may depend on the installed voice. Visible text remains available.
- Automated checks use a simulated DOM and mocked media events; they verify state/control flow, not actual browser playback, cup descriptions, voice quality, layout rendering, or real-user accessibility.

## Suggested live demonstration (about two minutes)
1. Open the default URL. Briefly show Help and explain screen-reader/keyboard navigation.
2. Start watching, turn visual narration on while paused, then resume; let the first line complete.
3. Open details, replay the sample description if needed, close it, show preserved time, resume.
4. Report a previous line, choose Not enough detail, review, submit, and return to the original paused position.
5. Say that descriptions are preset and reports remain local. Do not imply live AI analysis or real moderation.

## Local final checks
Run with your actual assets on the presentation computer. Check video/voice alignment, description accuracy at multiple times, audio queue lag, keyboard-only operation, real screen-reader operation, browser zoom, and the local save failure path. Record findings and actual fixes in OneDrive; do not describe synthetic checks as user tests.
