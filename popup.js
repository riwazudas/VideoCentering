document.getElementById('activateBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      if (window.videoElementCentering) {
        window.videoElementCentering.activateSelectionMode();
      }
    }
  });
  
  window.close();
});

document.getElementById('resetBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      if (window.videoElementCentering) {
        window.videoElementCentering.reset();
      }
    }
  });
  
  window.close();
});
