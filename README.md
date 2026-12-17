# Syncast — Final Application

Graduate Team 3 | CSC5056 Human-Computer Interaction | Version 0.3.2

Syncast is a browser application exploring how blind and low-vision viewers can obtain visual information while watching short videos. It brings visual narration, frame details, narration history, and feedback into one player. Viewers can ask for more detail, report a particular narration line, and return to their original watching position without automatically restarting playback.

This submission demonstrates the core interactions using one approximately 18-second tabletop clip, preset descriptions, and recorded audio. It does not connect to an AI model or a moderation service.

## 1. Access and setup

### Online access

- Hosted application: [Open Syncast on GitHub Pages](https://tontliu.github.io/HCI/).
- Source repository: [TontLiu/HCI](https://github.com/TontLiu/HCI).

The hosted application requires an internet connection and a browser with JavaScript enabled. No account, installation, API key, or Python process is needed to use the hosted page. GitHub Pages serves the HTML, JavaScript, styles, and media directly; it does not run `serve.py`.

The hosted address is the project-site address associated with the source repository. If it is unavailable, use the complete submitted application folder and the local instructions below. The repository's **Settings → Pages** displays its current publication URL and status.

### Local access

Requirements: Python 3, a browser with JavaScript enabled, and the complete application folder including `assets/`. The preview server uses only the Python standard library. No npm install, Python packages, login, or external API is required.

1. Extract the submission ZIP completely. Open the folder containing `index.html`, `app.js`, `style.css`, `serve.py`, and `assets/`.
2. Open a terminal in that folder. In the original iteration package, this is `02-Current-Iteration/prototype/`; in the application repository, it is the repository root.
3. Start the preview server:

   **Windows PowerShell**

   ```powershell
   python serve.py --open
   ```

   Alternatively, double-click `start-demo.bat` on Windows.

   **macOS / Linux**

   ```sh
   python3 serve.py --open
   ```

4. If a browser does not open automatically, open [http://127.0.0.1:8766/](http://127.0.0.1:8766/).
5. Keep the terminal running. Press **Ctrl+C** in that terminal to stop the server.

If port 8766 is already occupied, use another port:

```sh
python serve.py --port 8767 --open
```

On macOS/Linux, use `python3` instead of `python` if needed. The alternative address is [http://127.0.0.1:8767/](http://127.0.0.1:8767/).

The server prints its version and the absolute directory it is serving. The current application footer displays **v0.3.2**. Use the server rather than opening `index.html` as a `file://` URL, so that media loading and seeking use HTTP. Local operation does not require internet access once the application files and media are available; optional browser-generated speech depends on the browser and installed voice services.

## 2. Target device and context of use

**Target platform:** a responsive web application intended for a portrait smartphone viewport, originally designed around 390 × 844 logical pixels. A desktop or laptop browser can also display and operate it. The phone-shaped frame on desktop is visual presentation framing; no mobile installation is required.

Use a browser capable of HTML5 MP4 video and M4A audio playback, with JavaScript enabled. Browser storage must be available to save reports. Audio output is needed to hear the recorded descriptions. Browser speech synthesis is optional and is used only for spoken Help and report summaries. Compatibility on each browser, physical device, and screen-reader combination requires separate verification.

**Target users:** blind and low-vision people watching short videos who may miss information conveyed through visuals rather than the original soundtrack.

**Context:** while watching a clip, a viewer may want a visual description, additional object or spatial details, or a way to flag insufficient or potentially inaccurate narration. The application keeps those actions within the viewing flow and leaves the viewer in control of when playback resumes.

The interface and sample narration are in English. This version uses a single sample clip and is not a complete short-video feed.

## 3. Navigation and audio controls

Open the default address to reach the application home screen. Select **Start watching** to open the sample at `00:00`, paused. Visual narration is initially off. Use **Home** or the **syncast** header button to return to the home screen; starting again resets the viewing session but does not delete saved reports.

| Control | Purpose |
| --- | --- |
| **Turn on / Turn off** in the Visual Narration section | Enable or disable the visual narration track. The ON/OFF indicator shows the current preference. |
| **Resume playback / Pause video / Replay video** | Start, pause, or replay the clip. Replay starts from the beginning. |
| **App speech on / off** | Control the application's recorded and optional synthesized speech. This is separate from the visual narration preference and does not mute a system screen reader. |
| **Video sound on / off** | Control the original video soundtrack independently. It is off by default. |
| **Recent narrations** | Choose and replay a narration line that has become available during playback. |
| **Hear frame details** | Pause the video and open the details screen. |
| **Report narration issue** | Pause viewing and begin feedback on an available narration line. |
| **Help / How to use Syncast** | Open operating instructions. Return closes Help without automatically restarting playback. |

To hear the narration track, enable both **Visual Narration** and **App speech**. Recorded app speech lowers the original video's volume while it plays, then restores the volume. System screen-reader speech is controlled separately by the operating system; this app cannot coordinate all speech from external assistive tools.

## 4. Supported tasks and operating instructions

### T1 — Enable visual narration

1. Select **Start watching**.
2. In the Visual Narration section, select **Turn on**.
3. Select **Resume playback**.
4. Listen to the sample descriptions and read their displayed text. The two configured narration points are `00:01` and `00:10`.

You can also turn narration on during playback. Enabling it after a narration point requests the current line. The timestamps are preset sample data, not a prediction or live AI output. The first recording retains the filename `cue6.m4a` for compatibility, although its current cue time is one second.

### T2 — Get details and resume at your own pace

1. From the player, select **Hear frame details** during playback or while paused.
2. The application pauses the video and preserves the actual watching position. Where frame capture is available, it displays a snapshot of the paused video.
3. Read the sample object, position, and direction details. Select **Replay frame description** to hear the recorded details; opening the page alone does not start this recording.
4. Select **Close details — stay paused**, or press **Escape**. Details audio stops, the player returns to the preserved position, and focus moves to the playback control.
5. Select **Resume playback** when ready. If the clip has ended, the control offers **Replay video** instead.

The detail text and recording are preset for the sample cup scene. Capturing a current frame does not generate a description of it. The page explicitly identifies the description as preset.

### T3 — Report a current or earlier narration

1. Play until a narration is available. To demonstrate reporting an earlier line, allow playback to pass `00:10` before selecting **Report narration issue**.
2. Opening the report pauses the video and preserves the watching position.
3. Choose the intended line: for example, **Previous · 00:01** instead of **Current · 00:10**. You may select **Hear selected narration** to replay it. Selecting or replaying a line does not seek the video.
4. Select **Continue to report** and choose one issue:
   - **Not enough detail or unclear**
   - **Possibly inaccurate**
5. Optionally add a note of up to 300 characters. A note or factual correction is not required. **Review report** becomes available after an issue is selected.
6. Select **Review report**. Check the original line, narration timestamp, issue, note, and watching position. **Edit report** retains the draft. **Hear report summary** requests optional browser-generated speech.
7. Select **Submit report**. A successful receipt says **Saved on this device**. No report is sent to a real reviewer, and submitting does not change the narration.
8. Select **Return to video — stays paused**. The original watching position and narration preference are preserved. Resume explicitly when ready.

**Cancel and return to video**, or **Escape** while reporting, exits the draft and returns to the paused watching position. Back/Edit retain the current draft; starting a new report clears it. Before a narration is available, the report screen explains that playback must continue and prevents advancing with an empty selection. A failed local save offers **Try saving again**.

## 5. Accessibility and keyboard operation

The application includes native buttons, radio groups and text input, accessible control labels and pressed states, a skip link, visible focus styling, page-heading focus, and a polite status region for application feedback. Longer screens use page scrolling.

| Input | Operation |
| --- | --- |
| **Tab / Shift+Tab** | Move forward/backward through keyboard-focusable controls. |
| **Enter / Space** | Activate a focused native button. |
| **Arrow keys** | Change the selection within a focused native radio group. |
| **Escape** | Close Help, close frame details, or cancel a report/history screen, depending on the current screen. |

Blind and low-vision users can use their operating system's screen reader to discover and activate controls. The screen reader describes the interface; Syncast's visual narration describes the sample video. **App speech off** stops application speech without turning off the system screen reader. Visual narration text remains available when its preference is on, even if app speech is off.

These features describe the implementation, not a claim of verified compatibility, WCAG conformance, or completed target-user testing. Audible interaction between application speech and screen-reader speech still needs assessment on the intended device.

## 6. Data, simulation, and limitations

- **Video and descriptions:** one local approximately 18-second clip, two scripted narration lines, and a preset details recording. There is no AI video analysis, live description generation, upload facility, or voice-command interface.
- **Reports:** stored only in the current browser and origin using `localStorage`, under `syncast-final-reports`. Records include the sample clip, original narration, narration time, issue, optional note, return position, local status, and creation time. No account, database, network submission, or review queue is implemented.
- **Persistence:** reports are separate between the hosted site, local ports, browser profiles, and devices. Clearing site data removes saved reports. Restricted browser storage can prevent saving. The app has no report-management or deletion screen.
- **Audio:** recordings are local assets. Automatic cue playback waits for a current app recording to finish and may lag the video if the recording is long. Explicit user requests can interrupt app speech. Help and report-summary speech depend on browser speech synthesis and installed voices.
- **Frame details:** the screenshot follows the actual paused frame where capture succeeds; the description remains preset and is not inferred from that frame. If capture fails, the page displays a fallback message.
- **Validation:** implementation and historical checking notes are in [VERIFICATION.md](VERIFICATION.md). They do not establish final device compatibility, audible accuracy, or successful use by representative blind and low-vision participants. This README does not add new test results.

## 7. Files and implementation

```text
prototype/                  # Repository root when published separately
├── index.html              # Application shell and versioned asset references
├── style.css               # Responsive layout and visual styling
├── app.js                  # Playback, speech, focus, history and report logic
├── serve.py                # Local-only Python preview with HTTP byte ranges
├── start-demo.bat          # Windows launch shortcut
├── README.md               # Access, context and operating instructions
├── VERIFICATION.md         # Historical checks and verification boundaries
└── assets/
    ├── tabletop.mp4
    ├── blue-cup.jpg
    ├── cue6.m4a             # Current narration point: 00:01
    ├── cue10.m4a            # Current narration point: 00:10
    └── details.m4a
```

Keep the five listed media assets with the application. Older `paused.m4a`, `closed.m4a`, and `submitted.m4a` files may also be present; this version does not automatically play them.

The application uses HTML, CSS, plain JavaScript, native HTML media, Canvas frame capture, optional Web Speech synthesis, and browser-local storage. It has no framework build step or runtime package dependencies. The Python preview binds to this computer's loopback address only.

The default URL displays the application alone. On a wide desktop viewport, append `?mode=studio` to display development task shortcuts: T1/T2 start paused at `00:01`; T3 starts paused at `00:10` with earlier narration available. These are optional review conveniences, not required steps in the normal user flow.

## 8. Troubleshooting

| Symptom | What to do |
| --- | --- |
| Hosted page is unavailable | Check the repository's Pages publication status, or use the local setup above. |
| Port is already in use | Stop the previous server with Ctrl+C, or use `--port 8767` and the matching URL. |
| `python` is not found | Use an installed Python 3 command; on Windows try `py serve.py --open`, or on macOS/Linux use `python3`. |
| Old interface appears | Check the terminal's served directory and the page footer version. Restart the intended server and reload without cache. On a hosted copy, confirm the intended code has been published. |
| Video fails or times out | Confirm `assets/tabletop.mp4` is present, then select **Reload video**. Reload starts the current task again rather than preserving its draft. Use HTTP rather than `file://`. |
| No narration is audible | Check device/browser sound, **App speech**, and **Visual Narration**. Start playback or explicitly request a recording. Confirm the M4A files are present. |
| Spoken Help or summary is unavailable | Use the displayed text or a system screen reader; browser-generated speech is optional. |
| Report cannot be saved | Allow browser site storage and retry. A failure receipt means the report was not saved or sent. |
| Need to repeat the walkthrough | Use **Home → Start watching**. This resets viewing state; it does not clear previously saved local reports. |
