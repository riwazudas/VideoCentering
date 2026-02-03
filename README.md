# Video Element Centering - Chrome Extension

A Chrome extension that enhances video streaming experiences by allowing users to focus, center, and zoom on any element on a webpage.

## Features

### 🎯 Element Selection Mode
- DevTools-like element picker (similar to Ctrl + Shift + C)
- Hover over any element to highlight it
- Click to select and center the element
- Press ESC to cancel selection

### 🎨 Focus Mode
- Darkens all areas outside the selected element
- Creates a distraction-free viewing experience
- Selected element remains fully interactive
- Click outside to exit focus mode

### 🔍 Zoom Control
- Vertical zoom slider on the right edge
- Auto-hide slider (visible on hover)
- Zoom range: 0.5x to 3x
- Maintains element centering while zooming
- Automatic clamping to prevent overflow

### ⚡ Smart Centering
- Dynamically adjusts page layout
- Works with page zoom levels
- Element center always aligns with viewport center
- Responsive to window resizing

### 🔄 Easy Reset
- Click outside selected element to reset
- Restores original page state
- Resets zoom, padding, and transforms
- Removes all overlays

## Installation

### From Source

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `VideoCentering` folder

### Adding Icons

The extension needs icon files. You can:
- Create your own icons (16x16, 48x48, 128x128 PNG files)
- Use any icon generator service
- Place them in the `icons/` folder as:
  - `icon16.png`
  - `icon48.png`
  - `icon128.png`

## Usage

### Method 1: Extension Popup
1. Click the extension icon in the toolbar
2. Click "Activate Selection Mode"
3. Hover over and click an element to select it
4. Move mouse to the right edge to reveal the zoom slider
5. Adjust zoom as needed
6. Click anywhere outside the element to reset

### Method 2: Keyboard Shortcut (Optional)
You can add a keyboard shortcut in Chrome:
1. Go to `chrome://extensions/shortcuts`
2. Find "Video Element Centering"
3. Set your preferred shortcut

## How It Works

### Element Selection
- Uses event delegation to track mouse position
- Highlights elements on hover with a blue border
- Captures click events to select target element

### Centering Algorithm
1. Calculates element's bounding box
2. Computes element center and viewport center
3. Applies CSS transform to translate element to viewport center
4. Scales element based on zoom level
5. Maintains centering on window resize

### Overlay System
- Creates a fixed overlay covering the entire viewport
- Selected element has higher z-index to stay on top
- Click detection on overlay triggers reset
- Element remains interactive (pointer-events: auto)

### Zoom Constraints
- Maximum zoom clamped to 95% of viewport dimensions
- Prevents element from exceeding viewport boundaries
- Smooth transitions using CSS cubic-bezier easing

## Technical Details

### Files Structure
```
VideoCentering/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic
├── content.js            # Main functionality
├── content.css           # Styling
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md            # Documentation
```

### Key Technologies
- Chrome Extension Manifest V3
- Vanilla JavaScript (ES6+)
- CSS Transforms and Transitions
- DOM Manipulation API
- Chrome Scripting API

### Browser Compatibility
- Chrome 88+
- Edge 88+
- Other Chromium-based browsers

## Edge Cases Handled

✅ Dynamic layouts and responsive pages  
✅ Elements with existing transforms  
✅ Page zoom levels  
✅ Window resizing  
✅ Nested elements  
✅ Fixed/absolute positioned elements  
✅ Overflow and scroll prevention  
✅ Multiple activation/reset cycles  

## Limitations

- Does not work on Chrome internal pages (chrome://)
- Some video players with complex DRM may have restrictions
- Iframe content may require additional permissions

## Privacy

This extension:
- ✅ Runs only on pages you activate it on
- ✅ Does not collect any data
- ✅ Does not communicate with external servers
- ✅ Does not permanently modify page content
- ✅ All processing happens locally

## Troubleshooting

**Element doesn't center properly:**
- Try selecting a parent container
- Check if the element has fixed positioning
- Ensure the page has fully loaded

**Zoom slider doesn't appear:**
- Move mouse closer to the right edge (within 150px)
- Check if another extension is blocking it

**Page doesn't reset:**
- Click directly on the dark overlay (not the element)
- Use the "Reset Page" button in the popup
- Refresh the page as a last resort

## Future Enhancements

- [ ] Keyboard shortcuts for zoom control
- [ ] Save favorite element selections
- [ ] Custom dimming opacity
- [ ] Pan controls for zoomed elements
- [ ] Multi-monitor support improvements
- [ ] Element history/quick access

## Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## License

MIT License - feel free to use and modify as needed.

---

**Enjoy distraction-free viewing! 🎬**
