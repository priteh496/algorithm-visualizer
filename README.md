# 🧠 Algorithm Visualizer

An interactive educational website that brings algorithms to life through real-time animations. Watch sorting, searching, pathfinding, and graph traversal algorithms work — step by step.

## Live Demo

[Open Website](https://priteh496.github.io/algorithm-visualizer/)

---

## ✨ Features

### 📊 Sorting Algorithms
- **Bubble Sort** — Compare adjacent elements, bubble largest to top
- **Selection Sort** — Find minimum, move to front
- **Insertion Sort** — Build sorted portion one element at a time
- **Merge Sort** — Divide and conquer, O(n log n)
- **Quick Sort** — Partition around pivot, in-place

Each sorting visualization includes:
- Random array generation
- Start / Pause / Resume / Reset controls
- Adjustable array size (10–120 elements)
- Speed control (1–10)
- Comparison & swap counters
- Color-coded: comparing (yellow), swapping (red), sorted (green), pivot (purple)

### 🔍 Searching Algorithms
- **Linear Search** — Check each element sequentially
- **Binary Search** — Divide and conquer on sorted arrays

Features:
- Enter any target value
- Step-by-step element highlighting
- Search result display with index
- Eliminates impossible elements visually

### 🗺 Pathfinding Algorithms
- **BFS (Breadth First Search)** — Guarantees shortest path
- **DFS (Depth First Search)** — Fast exploration, no path guarantee

Grid features:
- Click or drag to draw walls
- Place/move start node (green) and end node (red)
- Watch frontier expand and path highlight
- Visited node count and path length display

### 🕸 Graph Traversal
- **BFS Traversal** — Visit nodes level by level
- **DFS Traversal** — Explore depth-first recursively

Graph builder:
- Click canvas to add nodes (auto-labeled A, B, C…)
- Switch to Edge mode and click two nodes to connect
- Drag nodes to rearrange
- Delete mode to remove nodes or edges
- Load a sample graph instantly

---

## 🚀 How to Run

No installation required. Simply open in your browser:

```bash
# Option 1: Just open the file
open algorithm-visualizer/index.html

# Option 2: With a local server (optional, for best performance)
cd algorithm-visualizer
python3 -m http.server 8080
# Then visit http://localhost:8080
```

---

## 📁 Project Structure

```
algorithm-visualizer/
├── index.html          # Home page
├── sorting.html        # Sorting visualizer
├── searching.html      # Searching visualizer
├── pathfinding.html    # Pathfinding grid
├── graph.html          # Graph traversal
│
├── css/
│   └── style.css       # All styles (dark theme, neon accents)
│
├── js/
│   ├── main.js         # Home page animations
│   ├── sorting.js      # Sorting algorithm implementations
│   ├── searching.js    # Searching algorithm implementations
│   ├── pathfinding.js  # Grid-based pathfinding (BFS/DFS)
│   ├── graph.js        # Interactive graph builder & traversal
│   └── utils.js        # Shared utilities (sleep, colors, canvas helpers)
│
├── assets/
└── README.md
```

---

## 🎨 Design

- **Dark theme** with neon cyan (`#00f5d4`) and purple (`#7c3aed`) accents
- **JetBrains Mono** for code/data elements
- **Syne** for display headings
- Background grid pattern for depth
- Smooth animations via `async/await` + `setTimeout`
- Canvas API for sorting and searching visualizations
- DOM grid for pathfinding
- Canvas API with custom node rendering for graph

---

## 📐 Big-O Complexity Display

Every algorithm page shows:
- Best Case
- Average Case
- Worst Case
- Space Complexity
- Additional properties (Stable sort? Requires sorted input?)

---

## 🤝 Contributing

1. Fork this repository
2. Create a feature branch: `git checkout -b feature/new-algorithm`
3. Commit your changes: `git commit -m "Add Heap Sort visualizer"`
4. Push to branch: `git push origin feature/new-algorithm`
5. Open a Pull Request

Ideas welcome:
- A* pathfinding
- Heap Sort / Radix Sort
- Dijkstra's algorithm
- Weighted graph support
- Algorithm race mode (compare two algorithms side by side)

---

## 📸 Screenshots

| Page | Description |
|------|-------------|
| Home | Overview with navigation cards |
| Sorting | Animated bar chart with controls |
| Searching | Array with target highlighting |
| Pathfinding | Interactive grid with wall drawing |
| Graph | Node-edge canvas with traversal log |

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

*Built with vanilla HTML, CSS, and JavaScript. No frameworks, no build tools, no dependencies.*
