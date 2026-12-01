# Ambient Light for YouTube

Created by **Deepak Katiyar**

A Chrome/Edge extension that adds a soft, colorful glow around YouTube videos. The glow matches whatever is on screen and shifts as the scenes change, similar to YouTube's cinematic mode, but with full control over how it looks.

## What it does

- Samples the video frames and paints a blurred, color-matched glow behind the player.
- Works in default, theater and fullscreen modes, and on Shorts.
- Follows the real picture area, so letterboxed and vertical videos glow correctly.
- Hides YouTube's built-in cinematic glow while active, to avoid a double effect.
- Saves your settings and syncs them through your browser profile.

## Install

1. Download and unzip the extension. Make sure you end up with the folder that directly contains `manifest.json`.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the folder containing `manifest.json`.
5. Open any YouTube video. The glow appears automatically.

> If you get "Manifest file is missing or unreadable", you selected the wrong folder (for example `icons`). Go up one level and select the folder that holds `manifest.json`.

## How to use

Click the extension icon in the toolbar to open the settings panel. Changes apply live while the video plays.

| Setting | What it does |
| --- | --- |
| On/off switch | Turns the glow on or off |
| Presets | Subtle, Balanced, Vivid, Cinema one-click looks |
| Intensity | Strength (opacity) of the glow |
| Blur | How soft or diffuse the glow is |
| Glow size | How far the glow spreads beyond the video |
| Saturation | Color richness of the glow |
| Brightness | Overall brightness of the glow |
| Color fade speed | How fast the glow follows scene changes (low = slow and calm, high = instant) |
| Update rate | How many times per second the glow refreshes (lower uses less CPU/GPU) |
| Fade in/out time | How long the glow takes to appear or disappear |
| Show in fullscreen | Enable or disable the glow in fullscreen |
| Reset to defaults | Restores the original settings |

## Tips

- Start with a preset, then fine-tune.
- For a calmer glow, lower **Color fade speed**.
- For a more dramatic glow, raise **Glow size** and **Saturation**, and lower **Blur** slightly.
- If your PC feels laggy, lower **Update rate** to 12-15 fps.
- It looks best in YouTube's dark theme.

## Troubleshooting

- **No glow visible:** reload the YouTube tab after installing. Check that the extension is enabled and Intensity is above 0.
- **Glow looks clipped or missing:** YouTube may have changed its page layout. Open the console (F12) and look for `[Ambient Light for YouTube] active`.
- **No glow on some videos:** protected content (such as some rentals) blocks the browser from reading frames.

## Files

- `manifest.json` - extension definition
- `content.js` - draws and animates the glow on YouTube pages
- `style.css` - glow layer and page transparency styles
- `popup.html / popup.css / popup.js` - the settings panel
- `icons/` - extension icons

## Changelog

- **1.0.1** - Fixed the glow being hidden by the black side bars in theater mode.
- **1.0.0** - Initial release.

## Credits

Made by Deepak Katiyar. Not affiliated with or endorsed by YouTube or Google.
