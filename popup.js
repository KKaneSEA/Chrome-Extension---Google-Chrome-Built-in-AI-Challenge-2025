

const output = document.getElementById("output");
const runButton = document.getElementById("run");
const linkDisplay = document.getElementById("linkDisplay");

runButton.addEventListener("click", async () => {
  output.textContent = "🔍 Searching for Terms of Service...";
  linkDisplay.textContent = "";
  runButton.disabled = true;
  runButton.style.opacity = "0.6";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"]
    });
  } catch (err) {
    console.error(err);
    output.textContent = "Error running script.";
    runButton.disabled = false;
    runButton.style.opacity = "1";
  }
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "termsNotFound") {
    output.textContent = "Company Legal Name:\nNo legal name found";
    linkDisplay.textContent = "No link found.";
    runButton.disabled = false;
    runButton.style.opacity = "1";
  }

  if (message.action === "legalNameFound") {
    output.textContent = `Potential Legal Name:\n${message.name}`;
    if (message.link) {
      linkDisplay.innerHTML = `<a href="${message.link}" target="_blank">🔗  View Terms of Service</a>`;
    } else {
      linkDisplay.textContent = "No link found.";
    }
    runButton.disabled = false;
    runButton.style.opacity = "1";
  }
});






