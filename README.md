<div align="center">

# SegDP_Visualizer | Flat Subsequence (Segment Tree + DP) Engine

#### 🔗 [Live Deployment Link](https://flat-subsequence-segment-tree-dp-vi.vercel.app/)

A web-based, interactive visualizer built with **strict TypeScript** for the $O(n \log n)$ algorithm that solves the "Longest Flat Subsequence" problem using Dynamic Programming and an Iterative Segment Tree.

### High-performance **algorithmic visualization engine**: Strict TypeScript + $O(n \log n)$ Dynamic Programming + Coordinate Compression + Iterative Segment Tree RMQ + DOM-Native SVG Rendering

[![Live Deployment](https://img.shields.io/badge/Live_Deployment-Vercel-000000?style=flat&logo=vercel&logoColor=white)](https://flat-subsequence-segment-tree-dp-vi.vercel.app/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x_Strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![JavaScript](https://img.shields.io/badge/Target-ES2020-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![HTML5](https://img.shields.io/badge/HTML5-DOM_Engine-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/)
[![SVG](https://img.shields.io/badge/SVG-Vector_Graphics-FFB13B?logo=svg&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/SVG)
[![Complexity](https://img.shields.io/badge/Time_Complexity-O(n_log_n)-00C853?style=flat)]()
[![Zero Runtime Dependencies](https://img.shields.io/badge/Runtime_Dependencies-Zero-6366F1?style=flat)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Raw Input ($A, K$) -> Coordinate Compression ($10^9 \to [0, m-1]$) -> Iterative Segment Tree Range Query $[A[i]-K, A[i]+K]$ -> DP State Transition -> Real-Time SVG Node Animation**

<h4>
  <a href="https://flat-subsequence-segment-tree-dp-vi.vercel.app/">View Live Deployment</a>
  <span> · </span>
  <a href="#quick-start-local">Quick Start</a>
  <span> · </span>
  <a href="#architecture">Architecture</a>
</h4>

</div>

---

A zero-runtime-dependency, strictly typed **TypeScript algorithmic visualization engine** engineered to demonstrate how **Coordinate Compression** and an **Iterative Segment Tree** optimize a classic $O(n^2)$ Dynamic Programming recurrence down to **$O(n \log n)$** for the **Longest Flat Subsequence** problem ($\vert{}A[i] - A[j]\vert{} \le K$). It decouples pure algorithmic state mutations from an asynchronous **DOM-native SVG rendering pipeline**, providing frame-by-frame inspection of binary-searched range queries, leaf point updates, and bottom-up parent merge propagations.

## Table of Contents
1. [The Engineering Problem & Solution](#the-engineering-problem--solution)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Algorithmic Execution Lifecycle](#algorithmic-execution-lifecycle)
5. [Tech Stack](#tech-stack)
6. [Project Structure](#project-structure)
7. [Demo](#demo)
8. [Quick Start (Local)](#quick-start-local)
9. [Core Engine Modules](#core-engine-modules)
10. [Mathematical & Architectural Deep-Dive](#mathematical--architectural-deep-dive)
11. [Runtime Parameters & Controls](#runtime-parameters--controls)
12. [Roadmap](#roadmap)
13. [Troubleshooting](#troubleshooting)
14. [Contributing & License](#contributing--license)

---

## The Engineering Problem & Solution

> **The Problem:** Given an integer array $A$ of size $n$ and a bound $K$, finding the longest subsequence $S$ where adjacent elements satisfy $\vert{}A[i] - A[j]\vert{} \le K$ via standard Dynamic Programming requires scanning all prior indices $j < i$ for each element—yielding an $O(n^2)$ time complexity that times out (TLE) on competitive programming constraints ($n \le 10^5$). Furthermore, indexing DP states directly by element values fails when $A[i] \le 10^9$ due to memory limits (MLE).

**The Algorithmic & Systems Solution:**
1. **The Coordinate Compression Layer ($O(n \log n)$ time):** Extracts all unique values in $A$, sorts them, and maps arbitrary values up to $10^9$ into a dense, contiguous rank index space $[0, m-1]$ where $m \le n$.
2. **The Iterative Segment Tree Acceleration Layer ($O(\log n)$ per op):** Replaces the $O(n)$ linear lookback scan with a bottom-up, 1-indexed range-maximum **Segment Tree** (`2 * size` heap layout) built over the compressed value space, querying the valid value window $[A[i] - K, A[i] + K]$ and performing point updates in $O(\log n)$ time.
3. **The Strictly Typed SVG Rendering Layer (`TypeScript -> ES2020`):** Enforces compile-time safety across DOM/SVG element generics (`SVGElementTagNameMap`, `Point`, `Map<number, number>`) while driving individual DOM-native `<svg>` nodes via CSS state classes without `<canvas>` pixel-redraw overhead.

---

## Features

| Feature | Description |
|---|---|
| **Strict TypeScript Core** | End-to-end compile-time type safety (`"strict": true`) for DOM selectors, SVG factory generics, and Segment Tree invariants |
| **$O(n \log n)$ DP Engine** | Optimizes the Longest Flat Subsequence recurrence from quadratic $O(n^2)$ scans to logarithmic range queries |
| **Coordinate Compression** | Dynamically maps sparse, large input values into a compact $[0, m-1]$ index array to prevent memory overflow |
| **DOM-Native SVG Tree** | Generates a responsive binary Segment Tree using vector graphics, enabling granular CSS node flashing (`build`, `query`, `inside`, `update`) and floating `merge = max` cards |
| **Step-by-Step Telemetry** | Real-time status bar and mathematical hint engine explaining active range bounds $[a - K, a + K]$ and DP transitions |
| **Custom Test Suites** | Supports arbitrary user-defined arrays $A$ and distance thresholds $K$ with balanced fallback seeding |
| **Zero Runtime Dependencies** | Compiles cleanly to standalone ES2020 browser JavaScript with zero external animation or graphing libraries |

---

## Architecture

```mermaid
flowchart TD
    TS["src/main.ts<br/>Strict TypeScript Source"] -. "tsc (ES2020)" .-> JS["js/main.js<br/>Zero-Dependency Browser Bundle"]
    Input["User Input<br/>Array A[] & Bound K"] --> CC["Coordinate Compression Engine<br/>Sort Unique & Map to [0, m-1]"]
    CC --> Init["Iterative Segment Tree Initializer<br/>Allocate 2*size Heap & Mount SVG Tree"]

    Init --> Loop["DP Iteration Engine<br/>For each a = A[i]"]
    Loop --> BinarySearch["Binary Search Bounds<br/>Map [a - K, a + K] to [li, ri]"]
    BinarySearch --> Query["Iterative Range Max Query<br/>rangeQuery(li, ri) in O(log m)"]

    Query --> Calc["DP Transition<br/>dp[a] = 1 + r"]
    Calc --> Update["Point Update & Parent Merge<br/>pointUpdate(idx(a), r + 1)"]

    Query -.-> Scheduler["Async Animation Scheduler<br/>Promise Sleep & Telemetry"]
    Update -.-> Scheduler
    Scheduler --> SVG["DOM-Native SVG Renderer<br/>CSS State Flashes & Merge Popups"]
```

<details>
<summary>ASCII version</summary>

```text
          ┌──────────────────────────────────────────────────────────┐
          │         TypeScript Build Layer (src/main.ts -> js/)      │
          │          Strict DOM & SVG Generics · Target ES2020       │
          └────────────────────────────┬─────────────────────────────┘
                                       │
          ┌────────────────────────────▼─────────────────────────────┐
          │                User Input & Control Layer                │
          │            Custom Array A[] · Bound K · Run/Reset        │
          └────────────────────────────┬─────────────────────────────┘
                                       │
          ┌────────────────────────────▼─────────────────────────────┐
          │              Coordinate Compression Module               │
          │    Extract Unique -> Sort O(n log n) -> Map [0..m-1]     │
          └────────────────────────────┬─────────────────────────────┘
                                       │
          ┌────────────────────────────▼─────────────────────────────┐
          │      Iterative Segment Tree + DP State Engine (2*size)   │
          │   Range Max Query [a-K, a+K] · Point Update O(log n)     │
          └──────┬─────────────────────┬──────────────────────┬──────┘
                 │                     │                      │
         1. Query Range         2. Compute DP[a]      3. Mutate Tree
                 │                     │                      │
          ┌──────▼──────┐    ┌─────────▼───────────┐   ┌──────▼──────┐
          │ Binary      │    │ dp[a] = 1 +         │   │ O(log n)    │
          │ Search      │    │ rangeQuery(li, ri)  │   │ Leaf->Root  │
          │ [li, ri]    │    │                     │   │ Pull Merge  │
          └──────┬──────┘    └─────────┬───────────┘   └──────┬──────┘
                 └─────────────────────┼──────────────────────┘
                                       │
                         Async Frame State Transitions
                                       │
          ┌────────────────────────────▼─────────────────────────────┐
          │                DOM-Native SVG Rendering Layer            │
          │   Node Highlighting · Merge Cards · Live Status Bar      │
          └──────────────────────────────────────────────────────────┘
```
</details>

---

## Algorithmic Execution Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant C as Coordinate Compressor
    participant D as DP Controller
    participant S as Iterative Segment Tree
    participant R as SVG DOM Renderer

    U->>C: Submit Array A[] and Constant K
    C->>C: Deduplicate & sort values -> compressed map [0..m-1]
    C->>R: Render compressed coordinate table & build 2*size SVG tree
    loop For each element a = A[i] (i = 0 to n - 1)
        D->>C: valueToIndexRange(a - K, a + K) via lowerBound / upperBound
        C-->>D: Return compressed range [li, ri] and rank idx = idOf.get(a)
        D->>S: rangeQuery(li, ri)
        S->>R: Dispatch SVG node traversal (query) & boundary-hit (inside) highlights
        S-->>D: Return best predecessor length r in O(log m)
        D->>D: Compute newVal = r + 1
        D->>S: pointUpdate(idx, r + 1)
        S->>R: Animate leaf update & bottom-up parent max merge popups
    end
    D->>R: Display final Longest Flat Subsequence length
```

<details>
<summary>Text version</summary>

```text
User submits Array A and threshold K
  │
  ├─ 1. Coordinate Compression:
  │     ├─ Extracts unique elements from A and sorts them in ascending order
  │     └─ Maps each unique value v to a dense index idOf.get(v) ∈ [0, m - 1]
  ├─ 2. Iterative Tree Construction:
  │     └─ Allocates a 1-indexed Segment Tree of size 2 * nextPow2(m) initialized to 0 and mounts SVG nodes
  ├─ 3. Iterative DP + Segment Tree Pipeline (for each a = A[i]):
  │     ├─ Computes valid value interval [a - K, a + K]
  │     ├─ Binary searches compressed array (lowerBound / upperBound) for index range [li, ri]
  │     ├─ Queries Segment Tree on [li, ri] in O(log m) to get r
  │     ├─ Computes new DP length r + 1
  │     └─ Updates leaf at size + idx and pulls parent merges max(left, right) up to root in O(log m)
  └─ 4. Outputs optimal Longest Flat Subsequence length
```
</details>

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Language & Compiler** | TypeScript 5.x (`"strict": true`), compiling to ES2020 |
| **Data Structures** | Iterative Range-Maximum Segment Tree (`2 * size` heap), Coordinate Compression Hash Maps |
| **Graphics Engine** | Scalable Vector Graphics (DOM-Native `<svg>`, `<g>`, `<circle>`, `<line>`, `<text>`) |
| **Styling & UI** | HTML5, TailwindCSS (CDN), Custom CSS Keyframes (`css/style.css`) |
| **Deployment** | Vercel Edge Network (Static deployment serving pre-compiled `js/main.js`) |

---

## Project Structure

```text
SegDP_Visualizer/
├── css/
│   └── style.css               # Custom SVG node transitions, color semantics & keyframe highlights
├── js/
│   └── main.js                 # Compiled ES2020 JavaScript bundle (auto-generated by `npm run build`)
├── src/
│   └── main.ts                 # Strictly typed Segment Tree, Coordinate Compression, DP & SVG engine
├── .gitignore                  # Excludes node_modules/ while tracking compiled js/main.js for static hosting
├── demo.gif                    # Real-time execution preview asset
├── index.html                  # Main application layout, hints panel, controls & SVG viewport
├── package.json                # TypeScript toolchain scripts (`build`, `watch`)
├── tsconfig.json               # Strict TypeScript compiler configuration (`src/` -> `js/`)
└── README.md                   # Architectural & mathematical documentation
```

---

## Demo

![Flat Subsequence (Segment Tree + DP) Visualizer](demo.gif)

---

## Quick Start (Local)

### Option A: Instant Zero-Build Execution

Because `js/main.js` is pre-compiled, you can run the visualizer immediately without installing Node.js:

```bash
# 1. Clone the repository
git clone [https://github.com/itsmeharshkumarsingh/SegDP_Visualizer.git](https://github.com/itsmeharshkumarsingh/SegDP_Visualizer.git)
cd SegDP_Visualizer

# 2. Open directly in your browser (or launch with VS Code Live Server)
# Windows:
start index.html
# macOS:
open index.html
# Linux:
xdg-open index.html
```

### Option B: TypeScript Development Workflow

To modify `src/main.ts` and recompile into `js/main.js`:

```bash
# 1. Install TypeScript devDependency
npm install

# 2. Compile once (src/main.ts -> js/main.js)
npm run build

# 3. Or run in watch mode for live recompilation on save
npm run watch
```

Then serve the root directory with VS Code **Live Server** or Python:

```bash
python3 -m http.server 5500
```

| Service | Local URL | Description |
|---|---|---|
| **Interactive Visualizer** | `http://localhost:5500` | Full SVG Segment Tree & DP animation workspace |

---

## Core Engine Modules (`src/main.ts`)

| Module / Function | Complexity | Responsibility |
|---|---|---|
| `compress()` | $O(n \log n)$ | Deduplicates and sorts input array `A`, populating `uniq` and `idOf: Map<number, number>` |
| `buildTree()` | $O(m)$ | Allocates the `2 * nextPow2(m)` Segment Tree array, computes $(x, y)$ geometry via `layout()`, and mounts SVG nodes |
| `valueToIndexRange(L, R)` | $O(\log m)$ | Uses custom `lowerBound` and `upperBound` binary searches to map $[a - K, a + K]$ to compressed bounds `[li, ri]` |
| `rangeQuery(li, ri)` | $O(\log m)$ | Iterative bottom-up RMQ across heap leaf pointers, highlighting `inside` hits and `query` parent traversals |
| `pointUpdate(idx, newVal)` | $O(\log m)$ | Updates leaf index `size + idx` and bubbles `max(seg[2*i], seg[2*i+1])` up to root with floating merge cards |
| `runDP()` | $O(n \log n)$ | Orchestrates per-element array flashing, range queries, point updates, and live answer telemetry |

---

## Mathematical & Architectural Deep-Dive

### 1. From $O(n^2)$ Naive DP to $O(n \log n)$ Segment Tree Optimization

In the naive formulation, computing the longest valid subsequence ending at index $i$ requires checking every prior index $j < i$:

$$dp[i] = 1 + \max_{\substack{0 \le j < i \\ |A[i] - A[j]| \le K}} dp[j]$$

This performs $O(n)$ work per state across $n$ elements, resulting in **$O(n^2)$ time complexity**.

By shifting the DP state from *array indices* to *compressed element values*, let $dp[v]$ represent the best subsequence length ending with value $v$. For each incoming element $a = A[i]$, any valid predecessor value $v$ must lie within the closed interval:

$$v \in [a - K, \, a + K]$$

| Optimization Stage | Mechanism | Complexity Impact |
|---|---|---|
| **1. Coordinate Compression** | Maps $m \le n$ unique values in $A$ to $[0, m-1]$ via sorting + binary search (`lowerBound` / `upperBound`) | Compresses $10^9$ value range into $O(n)$ memory |
| **2. Range Maximum Query** | Queries the Iterative Segment Tree over compressed indices $[li, ri]$ corresponding to $[a - K, a + K]$ | Reduces $O(n)$ inner loop scan to **$O(\log n)$** |
| **3. Point State Update** | Updates compressed leaf index `idOf.get(a)` with $1 + \text{rangeQuery}(li, ri)$ and pulls parent maxima | Maintains prefix invariant in **$O(\log n)$** |

Total time complexity across all $n$ elements drops to **$O(n \log n)$** with **$O(n)$ auxiliary space**.

### 2. Why DOM-Native SVG Over HTML5 `<canvas>`?
- **Granular Node Addressing:** Rather than clearing and repainting an entire bitmap `<canvas>` on every frame, each Segment Tree node is a distinct `<g>` vector element tracked in `groups: SVGGElement[]`. The animation loop directly toggles state classes (`build`, `query`, `inside`, `update`, `update2`) in $O(1)$ time.
- **Resolution Independence:** Vector nodes, edges, and floating merge cards scale crisply across any viewport or zoom level without pixelation.

---

## Runtime Parameters & Controls

| Parameter | Input Format | Description |
|---|---|---|
| **Input Array (`#arr`)** | Space-separated integers | Sequence of values to process (default: `1 5 4 3 8 6 9 7 2 4`) |
| **Difference Bound (`#k`)** | Non-negative integer | Maximum allowed difference $\vert{}A[i] - A[j]\vert{} \le K$ between adjacent subsequence elements (default: `3`) |
| **Controls (`Run` / `Reset`)** | Interactive UI Triggers | Executes the full coordinate compression, tree build, and DP animation pipeline, or resets the viewport |

---

## Roadmap

- [x] $O(n \log n)$ Coordinate Compression and Iterative Range-Maximum Segment Tree engine
- [x] Real-time DOM-native SVG tree generation, node traversal animations, and floating merge cards
- [x] Migration to **strict TypeScript** (`src/main.ts` -> `js/main.js`) with typed DOM/SVG factories
- [ ] Subsequence backtracking pointers to reconstruct and highlight the exact elements of $S$
- [ ] Side-by-side execution benchmark comparing $O(n^2)$ vs. $O(n \log n)$ step counts
- [ ] Exportable SVG/GIF execution traces for competitive programming editorials

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Changes in `src/main.ts` don't show up in browser | Run `npm run build` (or keep `npm run watch` active) so TypeScript recompiles `js/main.js` |
| SVG tree nodes overlap on large inputs | Keep custom interactive array sizes to $n \le 20$ for optimal visual spacing on standard viewports |
| Input validation fallback triggers | Ensure the array field contains valid integers separated by spaces and $K \ge 0$ |
| Animations appear instantaneous | Refresh the viewport and verify browser "Reduce Motion" accessibility flags are not overriding CSS transitions |

---

## Contributing & License

Engineered as an algorithmic systems showcase for SDE and Research Engineering technical interviews. While external pull requests are restricted to preserve baseline implementations, architectural feedback and issue reports are always welcome:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/BacktrackReconstruction`)
3. Commit your changes (`git commit -m 'feat: add parent pointer reconstruction for optimal subsequence'`)
4. Push to the branch (`git push origin feature/BacktrackReconstruction`)
5. Open a Pull Request

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.

<div align="center">

### ⭐ If you find this algorithmic visualizer useful, give the repository a star. ⭐

</div>