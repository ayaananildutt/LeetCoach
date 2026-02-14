// content.js - Scrapes LeetCode data and saves it to storage
console.log("LeetCoach Scraper Loaded");

function scrapeData() {
    // 1. Get Title
    const titleElement = document.querySelector('div[data-cy="question-title"]') ||
        document.querySelector('.text-title-large');
    const title = titleElement ? titleElement.innerText : "Unknown Problem";

    // 2. Get Difficulty
    const diffElement = document.querySelector('div.text-olive, div.text-yellow, div.text-pink');
    const difficulty = diffElement ? diffElement.innerText : "Unknown";

    // 3. Get Description
    const descElement = document.querySelector('div[data-track-load="description_content"]');
    const description = descElement ? descElement.innerText : "No description found.";

    // 4. Get User Code
    const codeLines = document.querySelectorAll('.view-lines .view-line');
    let code = "";
    codeLines.forEach(line => {
        code += line.innerText + "\n";
    });

    if (!code) code = "# Write your code here";

    return {
        problemTitle: title,
        difficulty: difficulty,
        problemDescription: description,
        userCode: code,
        lastUpdated: Date.now()
    };
}

// Run scrape every 3 seconds to catch changes
setInterval(() => {
    const data = scrapeData();
    chrome.storage.local.set({ leetcodeData: data });
}, 3000);
