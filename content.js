(function() {
  'use strict';

  class VideoElementCentering {
    constructor() {
      this.isSelectionMode = false;
      this.selectedElement = null;
      this.currentZoom = 1;
      this.minZoom = 0.5;
      this.maxZoom = 3;
      this.originalStyles = new Map();
      this.hoveredElement = null;
      this.candidateElements = [];
      this.currentCandidateIndex = 0;
      
      // Overlay elements
      this.overlayPanels = [];
      this.zoomSlider = null;
      this.selectionHighlight = null;
      
      // Bound event handlers
      this.handleMouseMove = this.handleMouseMove.bind(this);
      this.handleClick = this.handleClick.bind(this);
      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleOverlayClick = this.handleOverlayClick.bind(this);
      this.handleZoomChange = this.handleZoomChange.bind(this);
      this.handleMouseMoveForSlider = this.handleMouseMoveForSlider.bind(this);
      this.handleResize = this.handleResize.bind(this);
    }

    activateSelectionMode() {
      if (this.isSelectionMode) return;
      
      this.isSelectionMode = true;
      document.body.style.cursor = 'crosshair';
      
      // Create selection highlight
      this.createSelectionHighlight();
      
      // Add event listeners
      document.addEventListener('mousemove', this.handleMouseMove, true);
      document.addEventListener('click', this.handleClick, true);
      document.addEventListener('keydown', this.handleKeyDown, true);
    }

    createSelectionHighlight() {
      if (this.selectionHighlight) return;
      
      this.selectionHighlight = document.createElement('div');
      this.selectionHighlight.id = 'vec-selection-highlight';
      this.selectionHighlight.style.cssText = `
        position: absolute;
        border: 2px solid #4285f4;
        background: rgba(66, 133, 244, 0.1);
        pointer-events: none;
        z-index: 2147483646;
        display: none;
      `;
      
      // Create tooltip for element info
      const tooltip = document.createElement('div');
      tooltip.id = 'vec-selection-tooltip';
      tooltip.style.cssText = `
        position: absolute;
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 6px 10px;
        border-radius: 4px;
        font-family: monospace;
        font-size: 11px;
        pointer-events: none;
        z-index: 2147483647;
        display: none;
        white-space: nowrap;
      `;
      
      this.selectionHighlight.appendChild(tooltip);
      document.body.appendChild(this.selectionHighlight);
    }

    handleMouseMove(e) {
      if (!this.isSelectionMode) return;
      
      // Temporarily hide highlight to get element underneath
      if (this.selectionHighlight) {
        this.selectionHighlight.style.display = 'none';
      }
      
      let element = document.elementFromPoint(e.clientX, e.clientY);
      
      // Restore highlight
      if (this.selectionHighlight) {
        this.selectionHighlight.style.display = 'block';
      }
      
      if (!element) return;
      
      // Find the best candidate element (skip very large containers)
      element = this.findBestElement(element);
      
      // Build chain of parent elements for navigation
      this.buildCandidateChain(element);
      this.currentCandidateIndex = 0;
      
      this.hoveredElement = this.candidateElements[0];
      if (this.hoveredElement) {
        this.highlightElement(this.hoveredElement);
      }
    }
    
    findBestElement(element) {
      // Skip elements that are too large (likely containers)
      const rect = element.getBoundingClientRect();
      const viewportArea = window.innerWidth * window.innerHeight;
      const elementArea = rect.width * rect.height;
      
      // If element takes up more than 80% of viewport, try to find a better child
      if (elementArea > viewportArea * 0.8 && element.children.length > 0) {
        // Look for a smaller child element at the same point
        const children = Array.from(element.children);
        for (const child of children) {
          const childRect = child.getBoundingClientRect();
          const childArea = childRect.width * childRect.height;
          
          // If this child is smaller and visible, use it
          if (childArea < elementArea * 0.8 && childArea > 100) {
            return this.findBestElement(child);
          }
        }
      }
      
      return element;
    }
    
    buildCandidateChain(element) {
      this.candidateElements = [];
      let current = element;
      
      // Build chain from specific element up to body (but not including body/html)
      while (current && current !== document.body && current !== document.documentElement) {
        // Skip our own extension elements
        const id = current.id || '';
        if (!id.startsWith('vec-')) {
          this.candidateElements.push(current);
        }
        current = current.parentElement;
      }
      
      // Ensure we have at least one element
      if (this.candidateElements.length === 0 && element) {
        this.candidateElements.push(element);
      }
    }

    highlightElement(element) {
      if (!element) return;
      
      const rect = element.getBoundingClientRect();
      this.selectionHighlight.style.display = 'block';
      this.selectionHighlight.style.left = rect.left + window.scrollX + 'px';
      this.selectionHighlight.style.top = rect.top + window.scrollY + 'px';
      this.selectionHighlight.style.width = rect.width + 'px';
      this.selectionHighlight.style.height = rect.height + 'px';
      
      // Update tooltip
      const tooltip = this.selectionHighlight.querySelector('#vec-selection-tooltip');
      if (tooltip) {
        const tagName = element.tagName.toLowerCase();
        const id = element.id ? `#${element.id}` : '';
        
        let className = '';
        if (element.className && typeof element.className === 'string') {
          const classes = element.className.trim().split(' ').filter(c => c && !c.startsWith('vec-'));
          className = classes.length > 0 ? `.${classes[0]}` : '';
        }
        
        const dimensions = `${Math.round(rect.width)}×${Math.round(rect.height)}`;
        const level = this.candidateElements.length > 1 ? ` [${this.currentCandidateIndex + 1}/${this.candidateElements.length}]` : '';
        
        tooltip.textContent = `${tagName}${id}${className} ${dimensions}${level} | ↑↓ navigate | Click select`;
        tooltip.style.display = 'block';
        
        // Position tooltip above or below based on space
        if (rect.top > 30) {
          tooltip.style.top = '-26px';
          tooltip.style.bottom = 'auto';
        } else {
          tooltip.style.top = 'auto';
          tooltip.style.bottom = '-26px';
        }
        tooltip.style.left = '0';
      }
    }

    handleClick(e) {
      if (!this.isSelectionMode) return;
      
      e.preventDefault();
      e.stopPropagation();
      
      if (this.hoveredElement) {
        this.selectElement(this.hoveredElement);
        this.deactivateSelectionMode();
      }
    }

    handleKeyDown(e) {
      if (!this.isSelectionMode) return;
      
      if (e.key === 'Escape') {
        this.deactivateSelectionMode();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        // Move to parent element
        if (this.currentCandidateIndex < this.candidateElements.length - 1) {
          this.currentCandidateIndex++;
          this.hoveredElement = this.candidateElements[this.currentCandidateIndex];
          this.highlightElement(this.hoveredElement);
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        // Move to child element
        if (this.currentCandidateIndex > 0) {
          this.currentCandidateIndex--;
          this.hoveredElement = this.candidateElements[this.currentCandidateIndex];
          this.highlightElement(this.hoveredElement);
        }
      }
    }

    deactivateSelectionMode() {
      this.isSelectionMode = false;
      document.body.style.cursor = '';
      
      if (this.selectionHighlight) {
        this.selectionHighlight.style.display = 'none';
      }
      
      document.removeEventListener('mousemove', this.handleMouseMove, true);
      document.removeEventListener('click', this.handleClick, true);
      document.removeEventListener('keydown', this.handleKeyDown, true);
    }

    selectElement(element) {
      this.selectedElement = element;
      this.currentZoom = 1;
      
      // Save original styles
      this.saveOriginalStyles();
      
      // Create overlay
      this.createOverlay();
      
      // Create zoom slider
      this.createZoomSlider();
      
      // Center the element
      this.centerElement();
      
      // Add window resize listener
      window.addEventListener('resize', this.handleResize);
      
      // Add mousemove listener for slider auto-show
      document.addEventListener('mousemove', this.handleMouseMoveForSlider);
    }

    saveOriginalStyles() {
      this.originalStyles.clear();
      
      // Save body styles
      this.originalStyles.set(document.body, {
        padding: document.body.style.padding,
        margin: document.body.style.margin,
        overflow: document.body.style.overflow,
        position: document.body.style.position
      });
      
      // Save html styles
      this.originalStyles.set(document.documentElement, {
        overflow: document.documentElement.style.overflow,
        scrollBehavior: document.documentElement.style.scrollBehavior
      });
    }

    createOverlay() {
      if (this.overlayPanels.length > 0) return;
      
      // Create 4 separate panels that will frame the selected element
      const positions = ['top', 'right', 'bottom', 'left'];
      
      positions.forEach(position => {
        const panel = document.createElement('div');
        panel.className = `vec-overlay-panel vec-overlay-${position}`;
        panel.style.cssText = `
          position: fixed;
          background: rgba(0, 0, 0, 0.85);
          z-index: 2147483645;
          cursor: pointer;
        `;
        panel.addEventListener('click', this.handleOverlayClick);
        document.body.appendChild(panel);
        this.overlayPanels.push(panel);
      });
    }

    createZoomSlider() {
      if (this.zoomSlider) return;
      
      const container = document.createElement('div');
      container.id = 'vec-zoom-container';
      container.style.cssText = `
        position: fixed;
        right: 20px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 2147483647;
        opacity: 0;
        transition: opacity 0.3s;
        pointer-events: auto;
      `;
      
      const sliderWrapper = document.createElement('div');
      sliderWrapper.style.cssText = `
        background: rgba(255, 255, 255, 0.95);
        padding: 20px 15px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      `;
      
      const label = document.createElement('div');
      label.textContent = 'Zoom';
      label.style.cssText = `
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 12px;
        font-weight: 600;
        color: #333;
        margin-bottom: 10px;
        text-align: center;
      `;
      
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = this.minZoom;
      slider.max = this.maxZoom;
      slider.step = 0.05;
      slider.value = this.currentZoom;
      slider.style.cssText = `
        width: 150px;
        height: 6px;
        writing-mode: bt-lr;
        -webkit-appearance: slider-vertical;
        appearance: slider-vertical;
        cursor: pointer;
      `;
      slider.addEventListener('input', this.handleZoomChange);
      
      const valueDisplay = document.createElement('div');
      valueDisplay.id = 'vec-zoom-value';
      valueDisplay.textContent = '100%';
      valueDisplay.style.cssText = `
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 11px;
        color: #666;
        margin-top: 10px;
        text-align: center;
      `;
      
      sliderWrapper.appendChild(label);
      sliderWrapper.appendChild(slider);
      sliderWrapper.appendChild(valueDisplay);
      container.appendChild(sliderWrapper);
      document.body.appendChild(container);
      
      this.zoomSlider = container;
    }

    handleMouseMoveForSlider(e) {
      if (!this.zoomSlider) return;
      
      const viewportWidth = window.innerWidth;
      const distanceFromRight = viewportWidth - e.clientX;
      
      if (distanceFromRight < 150) {
        this.zoomSlider.style.opacity = '1';
      } else {
        this.zoomSlider.style.opacity = '0';
      }
    }

    handleZoomChange(e) {
      const newZoom = parseFloat(e.target.value);
      this.currentZoom = newZoom;
      
      // Update value display
      const valueDisplay = document.getElementById('vec-zoom-value');
      if (valueDisplay) {
        valueDisplay.textContent = Math.round(newZoom * 100) + '%';
      }
      
      this.centerElement();
    }

    centerElement() {
      if (!this.selectedElement) return;
      
      const rect = this.selectedElement.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Calculate the scaled dimensions
      const scaledWidth = rect.width * this.currentZoom;
      const scaledHeight = rect.height * this.currentZoom;
      
      // Clamp zoom if element becomes larger than viewport
      let effectiveZoom = this.currentZoom;
      if (scaledWidth > viewportWidth * 0.95 || scaledHeight > viewportHeight * 0.95) {
        const widthRatio = (viewportWidth * 0.95) / rect.width;
        const heightRatio = (viewportHeight * 0.95) / rect.height;
        effectiveZoom = Math.min(widthRatio, heightRatio, this.currentZoom);
      }
      
      // Calculate element's current center in viewport
      const elementCenterX = rect.left + rect.width / 2;
      const elementCenterY = rect.top + rect.height / 2;
      
      // Calculate viewport center
      const viewportCenterX = viewportWidth / 2;
      const viewportCenterY = viewportHeight / 2;
      
      // Calculate how much we need to translate
      const translateX = viewportCenterX - elementCenterX;
      const translateY = viewportCenterY - elementCenterY;
      
      // Apply transform to the selected element
      this.selectedElement.style.position = 'relative';
      this.selectedElement.style.zIndex = '2147483646';
      this.selectedElement.style.transform = `translate(${translateX}px, ${translateY}px) scale(${effectiveZoom})`;
      this.selectedElement.style.transformOrigin = 'center center';
      this.selectedElement.style.transition = 'transform 0.3s ease-out';
      
      // Prevent body scrolling
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      
      // Update the overlay to have a cutout for the element
      this.updateOverlayCutout();
    }

    updateOverlayCutout() {
      if (this.overlayPanels.length === 0 || !this.selectedElement) return;
      
      const rect = this.selectedElement.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Update each panel to frame the selected element
      // Top panel
      this.overlayPanels[0].style.top = '0';
      this.overlayPanels[0].style.left = '0';
      this.overlayPanels[0].style.width = '100vw';
      this.overlayPanels[0].style.height = Math.max(0, rect.top) + 'px';
      
      // Right panel
      this.overlayPanels[1].style.top = rect.top + 'px';
      this.overlayPanels[1].style.left = rect.right + 'px';
      this.overlayPanels[1].style.width = Math.max(0, viewportWidth - rect.right) + 'px';
      this.overlayPanels[1].style.height = rect.height + 'px';
      
      // Bottom panel
      this.overlayPanels[2].style.top = rect.bottom + 'px';
      this.overlayPanels[2].style.left = '0';
      this.overlayPanels[2].style.width = '100vw';
      this.overlayPanels[2].style.height = Math.max(0, viewportHeight - rect.bottom) + 'px';
      
      // Left panel
      this.overlayPanels[3].style.top = rect.top + 'px';
      this.overlayPanels[3].style.left = '0';
      this.overlayPanels[3].style.width = Math.max(0, rect.left) + 'px';
      this.overlayPanels[3].style.height = rect.height + 'px';
    }

    handleOverlayClick(e) {
      // Any click on any overlay panel should reset
      this.reset();
    }

    handleResize() {
      if (this.selectedElement) {
        this.centerElement();
      }
    }

    reset() {
      // Remove event listeners
      document.removeEventListener('mousemove', this.handleMouseMoveForSlider);
      window.removeEventListener('resize', this.handleResize);
      
      // Reset selected element styles
      if (this.selectedElement) {
        this.selectedElement.style.transform = '';
        this.selectedElement.style.position = '';
        this.selectedElement.style.zIndex = '';
        this.selectedElement.style.transformOrigin = '';
        this.selectedElement.style.transition = '';
      }
      
      // Restore original styles
      this.originalStyles.forEach((styles, element) => {
        Object.keys(styles).forEach(prop => {
          element.style[prop] = styles[prop];
        });
      });
      
      // Remove overlay
      if (this.overlayPanels.length > 0) {
        this.overlayPanels.forEach(panel => {
          panel.removeEventListener('click', this.handleOverlayClick);
          panel.remove();
        });
        this.overlayPanels = [];
      }
      
      // Remove zoom slider
      if (this.zoomSlider) {
        this.zoomSlider.remove();
        this.zoomSlider = null;
      }
      
      // Remove selection highlight
      if (this.selectionHighlight) {
        this.selectionHighlight.remove();
        this.selectionHighlight = null;
      }
      
      // Reset state
      this.selectedElement = null;
      this.currentZoom = 1;
      this.originalStyles.clear();
      
      // Deactivate selection mode if active
      if (this.isSelectionMode) {
        this.deactivateSelectionMode();
      }
    }
  }

  // Initialize and expose globally
  if (!window.videoElementCentering) {
    window.videoElementCentering = new VideoElementCentering();
  }
})();
