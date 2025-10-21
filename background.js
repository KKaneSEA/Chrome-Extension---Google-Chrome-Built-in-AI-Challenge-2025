chrome.runtime.onMessage.addListener(async (message) => {
  if (message.action === "termsFound") {
    try {
      const response = await fetch(message.url);
      const html = await response.text();

      // Strip HTML tags & normalize whitespace
      const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

      let legalName = "";

      // ----- PATTERN 1: Regex / keyword heuristics -----
      // Split text into sentences
      const sentences = text.match(/[^.?!]+[.?!]/g) || [];

      // Look for sentences with common keywords
      const candidateSentences = sentences.filter(s => /owned by|provided by|operator|company/i.test(s));

      for (const s of candidateSentences) {
        const match = s.match(/([A-Z][A-Za-z0-9&.,' ]+(Inc|LLC|Ltd|Corporation|Company))/);
        if (match) {
          legalName = match[0];
          break;
        }
      }

      // ----- AI CLEANUP / FALLBACK -----
      if ((!legalName || legalName.length < 3) && typeof Writer !== "undefined") {
        const availability = await Writer.availability();
        if (availability === "available" || availability === "downloadable") {
          const writer = await Writer.create({ tone: "neutral", format: "plain-text" });

          const prompt = `
You are an assistant that extracts ONLY the company's legally defined name from a Terms of Service.
Return exactly the company name as it appears in the document, nothing else.
Do NOT include extra words, greetings, or dates.

Terms of Service Text:
${text.slice(0, 8000)}
          `;

          let aiResult = await writer.write(prompt);
          aiResult = aiResult.trim();

          // Clean AI output with regex again
          const match = aiResult.match(/([A-Z][A-Za-z0-9&.,' ]+(Inc|LLC|Ltd|Corporation|Company))/);
          legalName = match ? match[0] : legalName; // fallback to regex result if AI fails
        }
      }

      if (!legalName) legalName = "No legal name found";

      console.log("Extracted legal name:", legalName);
     chrome.runtime.sendMessage({
  action: "legalNameFound",
  name: legalName,
  link: message.url || null
});

    } catch (err) {
      console.error("Error processing Terms of Service:", err);
      chrome.runtime.sendMessage({ action: "legalNameFound", name: "Error reading Terms of Service" });
    }
  }
});









