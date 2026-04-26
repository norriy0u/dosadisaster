# 🥞 Dosa or Disaster?

**The Ultimate Culinary Guessing Game**

Dosa or Disaster is a fast-paced, single-page web game where you act as a sous-chef, deciding if random combinations of ingredients can make a delicious South Indian dosa, before an AI Chef passes the final judgment.

![Dosa or Disaster](https://img.shields.io/badge/Status-Active-success)
![Tech Stack](https://img.shields.io/badge/Tech-HTML%20%7C%20CSS%20%7C%20JS-blue)
![Web Audio API](https://img.shields.io/badge/API-Web%20Audio-orange)

## ✨ Features

*   **Mock AI Chef Engine:** A custom-built internal engine analyzes procedurally generated ingredient combinations, correctly identifying vital bases (Rice Flour, Urad Dal) versus total disasters (Chocolate Syrup, Ketchup). It delivers culturally accurate, hilarious verdicts without requiring an external API key.
*   **Fast-Paced Gameplay:** You have exactly 8 seconds per round to decide. An animated CSS timer bar shrinks across the screen. Run out of time or guess wrong, and the screen shakes while you lose a life!
*   **Vibrant South Indian Aesthetic:** Designed entirely with pure CSS. The UI features a beautiful repeating banana-leaf background pattern, bright curry yellow accents, and playful, hand-drawn-style borders.
*   **Custom Shapes & Animations:** The "YES" button is shaped like a dosa (oval border-radius), and the "NO" button is a clipped CSS warning triangle. Ingredients wobble into view, and correct answers trigger a massive CSS confetti burst.
*   **Generative Carnatic Music:** The game features a 100% procedurally generated Web Audio API soundtrack. It plays a continuous, heavily filtered 110Hz sawtooth drone, overlaid with a randomized sine-wave melody based on Carnatic scales (Sa-Re-Ga-Ma-Pa).
*   **Local Leaderboard:** Your final score earns you a title (e.g., "Master Dosa Chef 👑" or "Order Zomato bhai"). The game saves the top 5 players locally using HTML5 `localStorage`.

## 🛠️ Technology Stack

*   **Core:** Pure HTML5, CSS3, Vanilla JavaScript. Zero external dependencies or frameworks.
*   **Audio:** Native Web Audio API (`AudioContext`, `OscillatorNode`, `BiquadFilterNode`, `GainNode`).
*   **Persistence:** HTML5 `localStorage` for the Leaderboard.
*   **Fonts:** Google Fonts "Nunito" for a friendly, rounded typographic feel.

## 🚀 Running Locally

You can run this project locally with any simple HTTP server.

1.  Clone the repository:
    ```bash
    git clone https://github.com/norriy0u/dosadisaster.git
    cd dosadisaster
    ```
2.  Start a local server. For example, using Node.js `http-server`:
    ```bash
    npx http-server .
    ```
3.  Open your browser and navigate to the provided local URL (e.g., `http://localhost:8080`).

## 📜 License

This project is open-source and available under the MIT License.
