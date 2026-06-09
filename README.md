# 🧭 Pathfinding Visualizer

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)

A highly interactive web application built to visualize classical graph algorithms. This project demonstrates complex state management in React, focusing on algorithmic efficiency, strictly immutable state updates, and separating heavy mathematical computations from the UI rendering cycle to maintain high-framerate animations.

**🔗 [View Live Deployment](https://pathfinding-visualizer-ochre.vercel.app)**

## 🚀 Features

* **4 Graph Algorithms:** * **Dijkstra's Algorithm:** The father of pathfinding algorithms; guarantees the shortest path.
  * **A* Search:** Uses heuristics to guarantee the shortest path much faster than Dijkstra's.
  * **Breadth-First Search (BFS):** Unweighted algorithm; guarantees the shortest path.
  * **Depth-First Search (DFS):** Unweighted algorithm; does *not* guarantee the shortest path (used for maze traversal).
* **Interactive Grid:** Users can draw impenetrable walls, and drag-and-drop the Start and Finish nodes in real-time.
* **Live Analytics Engine:** Tracks exact nodes explored, shortest path step-count, and raw mathematical compute time (in milliseconds).
* **Dynamic Speed Controls:** Adjust animation tick rates without interrupting the underlying React state.
* **Custom Theming:** Full Light/Dark mode toggle built with Tailwind CSS.

## 🧠 Technical Architecture

This application was engineered to handle thousands of DOM updates per second without crashing the browser. 
* **Immutable State:** Handled the "Ghost Node" race condition during rapid mouse-dragging by utilizing functional state updates and deep array cloning to prevent stale closures.
* **Animation Engine:** Bypassed standard React state for the actual grid animations. Instead of triggering a full component re-render for every single node visit (which would cause massive lag), the app utilizes a `useRef` tracked array of `setTimeout` IDs and raw DOM class manipulation to ensure perfectly smooth, 60fps animations.

## 💻 Local Setup

To run this project locally:

```bash
git clone [https://github.com/rniszn/pathfinding-visualizer.git](https://github.com/rniszn/pathfinding-visualizer.git)
cd pathfinding-visualizer
npm install
npm run dev