# Quick Installation Guide

## Step 1: Generate Icons

1. Open `generate-icons.html` in your browser
2. Click "Download All Icons" button
3. Move the downloaded PNG files to the `icons/` folder:
   - icon16.png
   - icon48.png
   - icon128.png

## Step 2: Load Extension in Chrome

1. Open Chrome and go to: `chrome://extensions/`
2. Enable **Developer mode** (toggle switch in top-right corner)
3. Click **Load unpacked**
4. Select the `VideoCentering` folder
5. The extension should now appear in your extensions list

## Step 3: Pin the Extension (Optional)

1. Click the puzzle piece icon in Chrome toolbar
2. Find "Video Element Centering"
3. Click the pin icon to keep it visible

## Step 4: Test It Out

1. Go to any video streaming website (YouTube, Netflix, etc.)
2. Click the extension icon
3. Click "Activate Selection Mode"
4. Hover over the video player and click it
5. Move your mouse to the right edge to reveal the zoom slider
6. Click outside the video to reset

## Troubleshooting

### Icons Don't Show Up
- Make sure the PNG files are in the `icons/` folder
- File names must be exactly: `icon16.png`, `icon48.png`, `icon128.png`
- Try reloading the extension

### Extension Doesn't Load
- Check for errors in `chrome://extensions/`
- Make sure all files are in the correct location
- Verify `manifest.json` is valid JSON

### Selection Mode Doesn't Activate
- Check the browser console for errors (F12)
- Make sure you're not on a restricted page (chrome://, etc.)
- Try refreshing the page first

## File Structure Check

Your folder should look like this:
```
VideoCentering/
├── manifest.json
├── popup.html
├── popup.js
├── content.js
├── content.css
├── README.md
├── INSTALL.md
├── generate-icons.html
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Usage Tips

- Works best on video streaming sites
- Select the video player element for best results
- Use zoom slider to adjust size
- Click ESC during selection to cancel
- Click outside dimmed area to reset everything

## Need Help?

Check the main README.md for detailed documentation and troubleshooting.

---

**You're all set! Enjoy your enhanced viewing experience! 🎬**
