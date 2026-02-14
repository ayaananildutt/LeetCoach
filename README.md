# LeetCoach V1

LeetCoach V1 is an AI-powered coding companion designed to help you master LeetCode problems. It integrates directly into the LeetCode interface, offering personalized hints and guidance without giving away the solution.

## Features

- **Real-time Context Awareness:** Reads the current problem description, difficulty, and your code to provide relevant help.
- **AI-Powered Hints:** Uses Google's Gemini 1.5 Flash model to generate intelligent, context-aware hints.
- **Integrated Chat Interface:** A sleek, dark-themed chat window that sits right next to your coding environment.
- **Code Highlighting:** Beautiful syntax highlighting for code snippets within the chat.
- **Privacy Focused:** Your API key is stored locally in your browser.

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Styling:** Tailwind CSS, Lucide React (Icons)
- **AI:** Google Generative AI SDK (@google/generative-ai)
- **Extension:** Chrome Extension Manifest V3

## Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/leetcoach-v1.git
    cd leetcoach-v1
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Build the extension:**
    ```bash
    npm run build
    ```

4.  **Load into Chrome:**
    -   Open Chrome and navigate to `chrome://extensions`.
    -   Enable "Developer mode" in the top right corner.
    -   Click "Load unpacked" and select the `dist` directory created in your project folder.

5.  **Configure API Key:**
    -   Open a LeetCode problem page.
    -   Click the LeetCoach icon or open the side panel.
    -   Enter your Google Gemini API key (get one [here](https://aistudio.google.com/app/apikey)).

## Development

To run the project in development mode (web view):

```bash
npm run dev
```

## License

MIT
