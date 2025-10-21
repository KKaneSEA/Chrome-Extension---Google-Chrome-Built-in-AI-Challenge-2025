(() => {
  const linkKeywords = [
    "terms of service",
    "terms of use",
    "terms",
    "terms & conditions",
    "user agreement",
    "privacy notice",
    "terms & conditions"
  ];

  let termsLink = null;

  // Find link by link text
  termsLink = Array.from(document.querySelectorAll("a")).find(a =>
    linkKeywords.some(k => a.textContent.toLowerCase().includes(k))
  )?.href;

  // Fallback: check href
  if (!termsLink) {
    termsLink = Array.from(document.querySelectorAll("a")).find(a =>
      a.href.toLowerCase().includes("/terms")
    )?.href;
  }

  if (termsLink) {
    console.log("Found Terms link:", termsLink);
    chrome.runtime.sendMessage({ action: "termsFound", url: termsLink });
  } else {
    console.log("No Terms of Service link found on this page.");
  }
})();
