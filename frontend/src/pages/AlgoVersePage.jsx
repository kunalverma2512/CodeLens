import { useState, useMemo, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
// eslint-disable-next-line no-unused-vars -- used via <motion.*>
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Layers,
  ArrowUpDown,
  Search,
  Network,
  Zap,
  Gem,
  Undo2,
  Scissors,
  FileText,
  GitFork,
  LayoutGrid,
  Sigma,
  X,
  Clock,
  Cpu,
  BookOpen,
  Eye,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Copy,
  Check,
  Code2,
} from "lucide-react";
import { Plate, Button, Badge, SectionEyebrow } from "../components/ui/Primitives";
import { EmptyStateSpot } from "../components/illustrations/CodeLensArt";
import OpticalRayPlate from "../components/plates/OpticalRayPlate";
import TopoContourPlate from "../components/plates/TopoContourPlate";
import { SpotlightCard } from "../components/plates/TactilePrimitives";

const CATEGORIES = [
  { id: "all", name: "All Algorithms", Icon: Layers },
  { id: "sorting", name: "Sorting", Icon: ArrowUpDown },
  { id: "searching", name: "Searching", Icon: Search },
  { id: "graph", name: "Graph", Icon: Network },
  { id: "dynamic", name: "Dynamic Programming", Icon: Zap },
  { id: "greedy", name: "Greedy", Icon: Gem },
  { id: "backtracking", name: "Backtracking", Icon: Undo2 },
  { id: "divide", name: "Divide & Conquer", Icon: Scissors },
  { id: "string", name: "String", Icon: FileText },
  { id: "tree", name: "Tree", Icon: GitFork },
  { id: "array", name: "Array", Icon: LayoutGrid },
  { id: "math", name: "Mathematical", Icon: Sigma },
];

const ALGORITHMS = [
  {
    id: 1,
    name: "Dijkstra's Algorithm",
    category: "Graph",
    categories: ["graph", "greedy"],
    practiceTag: "shortest paths",
    visualizerType: "dijkstra",
    difficulty: "Medium",
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V)",
    description:
      "Finds shortest paths from a single source to all vertices in a graph with non-negative edge weights.",
    keyIdea:
      "Greedily finalize the closest unvisited node using a min-priority queue, then relax all of its outgoing edges. Because edge weights are non-negative, a popped distance can never be improved later.",
    steps: [
      "Initialize dist[source] = 0 and all other distances to ∞.",
      "Push (0, source) into a min-heap.",
      "Pop the vertex u with smallest distance; skip if stale.",
      "Relax every edge (u, v, w): if dist[u] + w < dist[v], update and push.",
    ],
    tags: ["Shortest Path", "Greedy", "Priority Queue"],
    code: `function dijkstra(adj, src) {
  const dist = new Map([[src, 0]]);
  const pq = [[0, src]]; // min-heap by distance

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift();
    if (d > (dist.get(u) ?? Infinity)) continue;

    for (const [v, w] of adj.get(u) || []) {
      const nd = d + w;
      if (nd < (dist.get(v) ?? Infinity)) {
        dist.set(v, nd);
        pq.push([nd, v]);
      }
    }
  }
  return dist;
}`,
  },
  {
    id: 2,
    name: "Quick Sort",
    category: "Sorting",
    categories: ["sorting", "divide"],
    practiceTag: "sortings",
    visualizerType: "quicksort",
    difficulty: "Medium",
    timeComplexity: "O(n log n) avg",
    spaceComplexity: "O(log n)",
    description:
      "Fast in-place divide-and-conquer sort that partitions elements around a chosen pivot.",
    keyIdea:
      "Pick a pivot and reorder the subarray so smaller elements sit to its left and larger ones to its right. Recursively sort both halves — randomized pivots avoid the O(n²) worst case on sorted input.",
    steps: [
      "Select a pivot element (ideally randomized or median-of-three).",
      "Partition the range into elements < pivot and elements ≥ pivot.",
      "Place the pivot at its final sorted index p.",
      "Recursively sort [l, p - 1] and [p + 1, r].",
    ],
    tags: ["Divide & Conquer", "In-place", "Unstable"],
    code: `function quickSort(arr, l = 0, r = arr.length - 1) {
  if (l >= r) return arr;
  const pivot = arr[r];
  let i = l;
  for (let j = l; j < r; j++) {
    if (arr[j] < pivot) {
      [arr[i], arr[j]] = [arr[j], arr[i]];
      i++;
    }
  }
  [arr[i], arr[r]] = [arr[r], arr[i]];
  quickSort(arr, l, i - 1);
  quickSort(arr, i + 1, r);
  return arr;
}`,
  },
  {
    id: 3,
    name: "Knuth-Morris-Pratt (KMP)",
    category: "String",
    categories: ["string"],
    practiceTag: "strings",
    visualizerType: "kmp",
    difficulty: "Hard",
    timeComplexity: "O(n + m)",
    spaceComplexity: "O(m)",
    description:
      "Linear-time pattern matching that eliminates redundant re-comparisons after a mismatch.",
    keyIdea:
      "Precompute the Longest Proper Prefix-Suffix (LPS / π) array for the pattern. On mismatch at index j, fall back to lps[j - 1] instead of restarting from 0, so the text pointer never moves backward.",
    steps: [
      "Build the prefix function array lps[] of length m for the pattern.",
      "Scan the text from i = 0 with pattern index j = 0.",
      "On match, advance both i and j; report a match when j == m.",
      "On mismatch, fall back j = lps[j - 1] while j > 0, else advance i.",
    ],
    tags: ["Pattern Matching", "Prefix Function", "Linear Time"],
    code: `function kmpSearch(text, pat) {
  const lps = new Array(pat.length).fill(0);
  for (let i = 1, len = 0; i < pat.length; ) {
    if (pat[i] === pat[len]) lps[i++] = ++len;
    else if (len > 0) len = lps[len - 1];
    else i++;
  }
  const hits = [];
  for (let i = 0, j = 0; i < text.length; ) {
    if (text[i] === pat[j]) { i++; j++; }
    if (j === pat.length) {
      hits.push(i - j);
      j = lps[j - 1];
    } else if (i < text.length && text[i] !== pat[j]) {
      j ? (j = lps[j - 1]) : i++;
    }
  }
  return hits;
}`,
  },
  {
    id: 4,
    name: "Binary Search",
    category: "Searching",
    categories: ["searching", "divide"],
    practiceTag: "binary search",
    visualizerType: "binarysearch",
    difficulty: "Easy",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    description:
      "Halves a sorted search space or monotonic predicate on every iteration.",
    keyIdea:
      "Maintain an invariant over [lo, hi] where the target or answer boundary must live. Inspect mid and discard the half that cannot contain a valid answer, shrinking the interval logarithmically.",
    steps: [
      "Set lo and hi to the inclusive bounds of the search space.",
      "Compute mid = lo + Math.floor((hi - lo) / 2).",
      "Evaluate the predicate or comparison at mid.",
      "Move lo = mid + 1 or hi = mid - 1 until converged.",
    ],
    tags: ["Monotonic", "Iterative", "Logarithmic"],
    code: `function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
  },
  {
    id: 5,
    name: "Floyd-Warshall",
    category: "Graph",
    categories: ["graph", "dynamic"],
    practiceTag: "graphs",
    visualizerType: "floyd",
    difficulty: "Hard",
    timeComplexity: "O(V³)",
    spaceComplexity: "O(V²)",
    description:
      "All-pairs shortest path algorithm that handles negative edge weights (without negative cycles).",
    keyIdea:
      "Dynamic programming over intermediate vertices: allow vertex k as a waypoint between every pair (i, j) and update dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]).",
    steps: [
      "Initialize matrix dist[i][j] with edge weights (0 on diagonal, ∞ elsewhere).",
      "For each intermediate vertex k from 1 to V:",
      "Iterate over all pairs (i, j) and relax through k.",
      "Check if any dist[i][i] < 0 to detect negative cycles.",
    ],
    tags: ["Dynamic Programming", "All Pairs", "Matrix"],
    code: `function floydWarshall(dist) {
  const n = dist.length;
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
        }
      }
    }
  }
  return dist;
}`,
  },
  {
    id: 6,
    name: "Merge Sort",
    category: "Sorting",
    categories: ["sorting", "divide"],
    practiceTag: "divide and conquer",
    visualizerType: "mergesort",
    difficulty: "Medium",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    description:
      "Stable divide-and-conquer sort with guaranteed O(n log n) worst-case performance.",
    keyIdea:
      "Split the array into two halves until subarrays have size 1, then merge adjacent sorted halves using two pointers in linear time while preserving equal-element order.",
    steps: [
      "Divide [l, r] at midpoint m into [l, m] and [m + 1, r].",
      "Recursively sort both halves.",
      "Merge with two pointers taking the smaller head element each time.",
      "Copy any remaining tail elements back into the original array.",
    ],
    tags: ["Divide & Conquer", "Stable", "External Sorting"],
    code: `function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}`,
  },
  {
    id: 7,
    name: "0/1 Knapsack DP",
    category: "Dynamic Programming",
    categories: ["dynamic"],
    practiceTag: "dp",
    visualizerType: "knapsack",
    difficulty: "Medium",
    timeComplexity: "O(n · W)",
    spaceComplexity: "O(W)",
    description:
      "Maximizes total value within weight capacity W when each item can be picked at most once.",
    keyIdea:
      "Each capacity state dp[w] stores the best value achievable using items processed so far. Iterating w backward ensures every item is considered at most once in the 1D space-optimized array.",
    steps: [
      "Create dp array of size W + 1 filled with 0.",
      "For each item with (weight, value):",
      "Iterate w from W down to weight.",
      "Set dp[w] = max(dp[w], dp[w - weight] + value).",
    ],
    tags: ["State Transition", "Optimization", "Bottom-Up"],
    code: `function knapsack01(items, capacity) {
  const dp = new Array(capacity + 1).fill(0);
  for (const { weight, value } of items) {
    for (let w = capacity; w >= weight; w--) {
      dp[w] = Math.max(dp[w], dp[w - weight] + value);
    }
  }
  return dp[capacity];
}`,
  },
  {
    id: 8,
    name: "Activity Selection",
    category: "Greedy",
    categories: ["greedy"],
    practiceTag: "greedy",
    visualizerType: "activity",
    difficulty: "Easy",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(1)",
    description:
      "Schedules the maximum number of mutually non-overlapping intervals.",
    keyIdea:
      "By an exchange argument, always choosing the compatible interval that finishes earliest leaves the maximum remaining timeline for future intervals.",
    steps: [
      "Sort all intervals in ascending order of end time.",
      "Track lastEnd = -∞ and count = 0.",
      "For each interval [start, end], if start ≥ lastEnd, pick it.",
      "Update lastEnd = end and increment count.",
    ],
    tags: ["Intervals", "Exchange Argument", "Scheduling"],
    code: `function selectActivities(intervals) {
  const sorted = [...intervals].sort((a, b) => a.end - b.end);
  const picked = [];
  let lastEnd = -Infinity;
  for (const iv of sorted) {
    if (iv.start >= lastEnd) {
      picked.push(iv);
      lastEnd = iv.end;
    }
  }
  return picked;
}`,
  },
  {
    id: 9,
    name: "Lowest Common Ancestor (Binary Lifting)",
    category: "Tree",
    categories: ["tree"],
    practiceTag: "trees",
    visualizerType: "lca",
    difficulty: "Hard",
    timeComplexity: "O(log n) query",
    spaceComplexity: "O(n log n)",
    description:
      "Answers ancestor and LCA queries on rooted trees in logarithmic time after preprocessing.",
    keyIdea:
      "Store up[u][j] = the 2^j-th ancestor of u. Lift the deeper node to match depths, then jump both upward together by decreasing powers of two until their parents coincide.",
    steps: [
      "Run DFS to record depth[u] and immediate parent up[u][0].",
      "Fill table: up[u][j] = up[up[u][j - 1]][j - 1].",
      "Equalize depths of u and v using binary jumps.",
      "If u ≠ v, jump both down from log(n) to 0 while parents differ; return up[u][0].",
    ],
    tags: ["Binary Lifting", "Trees", "Preprocessing"],
    code: `function lca(u, v, depth, up, LOG) {
  if (depth[u] < depth[v]) [u, v] = [v, u];
  let diff = depth[u] - depth[v];
  for (let j = 0; j < LOG; j++) {
    if (diff & (1 << j)) u = up[u][j];
  }
  if (u === v) return u;
  for (let j = LOG - 1; j >= 0; j--) {
    if (up[u][j] !== up[v][j]) {
      u = up[u][j];
      v = up[v][j];
    }
  }
  return up[u][0];
}`,
  },
  {
    id: 10,
    name: "Sliding Window",
    category: "Array",
    categories: ["array"],
    practiceTag: "two pointers",
    visualizerType: "sliding",
    difficulty: "Easy",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    description:
      "Maintains a contiguous subarray satisfying a constraint while sweeping left to right.",
    keyIdea:
      "Expand the right boundary to absorb new elements and shrink the left boundary only when the constraint is violated (or to tighten a valid answer). Each index enters and leaves once.",
    steps: [
      "Initialize left pointer l = 0 and window state.",
      "Advance r from 0 to n - 1, adding arr[r] to the state.",
      "While the window violates (or satisfies) the condition, remove arr[l] and increment l.",
      "Update the best answer from the current window [l, r].",
    ],
    tags: ["Two Pointers", "Subarray", "Linear Time"],
    code: `function maxSubarraySumK(arr, k) {
  let sum = 0, best = -Infinity;
  for (let r = 0; r < arr.length; r++) {
    sum += arr[r];
    if (r >= k) sum -= arr[r - k];
    if (r >= k - 1) best = Math.max(best, sum);
  }
  return best;
}`,
  },
  {
    id: 11,
    name: "N-Queens Backtracking",
    category: "Backtracking",
    categories: ["backtracking"],
    practiceTag: "brute force",
    visualizerType: "nqueens",
    difficulty: "Medium",
    timeComplexity: "O(n!)",
    spaceComplexity: "O(n)",
    description:
      "Places n chess queens on an n×n board so no two share a row, column, or diagonal.",
    keyIdea:
      "Place one queen per row while tracking occupied columns and diagonals (row - col, row + col) in O(1) lookup sets. Prune invalid branches immediately and backtrack on return.",
    steps: [
      "Start recursion at row = 0 with empty col/diag sets.",
      "Try each column c; skip if c, r - c, or r + c is occupied.",
      "Place the queen, mark sets, and recurse on row + 1.",
      "Undo placement and unmark sets upon backtracking.",
    ],
    tags: ["Recursion", "Pruning", "Search Tree"],
    code: `function solveNQueens(n) {
  const cols = new Set(), d1 = new Set(), d2 = new Set();
  const board = Array(n).fill(-1);
  const solutions = [];
  function dfs(r) {
    if (r === n) return solutions.push([...board]);
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
      cols.add(c); d1.add(r - c); d2.add(r + c); board[r] = c;
      dfs(r + 1);
      cols.delete(c); d1.delete(r - c); d2.delete(r + c); board[r] = -1;
    }
  }
  dfs(0);
  return solutions;
}`,
  },
  {
    id: 12,
    name: "Sieve of Eratosthenes",
    category: "Mathematical",
    categories: ["math"],
    practiceTag: "number theory",
    visualizerType: "sieve",
    difficulty: "Easy",
    timeComplexity: "O(n log log n)",
    spaceComplexity: "O(n)",
    description:
      "Computes every prime number up to N rapidly by crossing out composite multiples.",
    keyIdea:
      "Whenever an unmarked integer p ≤ √N is encountered, it must be prime. Mark all multiples starting at p² (smaller multiples were already crossed out by smaller prime factors).",
    steps: [
      "Allocate boolean array isPrime[0..N] set to true (0, 1 false).",
      "Loop p from 2 while p * p ≤ N.",
      "If isPrime[p] is true, mark p², p² + p, p² + 2p, … as false.",
      "Collect all remaining indices marked true.",
    ],
    tags: ["Number Theory", "Primes", "Precomputation"],
    code: `function sieve(n) {
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = isPrime[1] = false;
  for (let p = 2; p * p <= n; p++) {
    if (!isPrime[p]) continue;
    for (let m = p * p; m <= n; m += p) {
      isPrime[m] = false;
    }
  }
  return isPrime
    .map((ok, i) => (ok ? i : -1))
    .filter((i) => i !== -1);
}`,
  },
];

// ─── Real Step-by-Step Trace Builders ─────────────────────────────────────────

const DIJKSTRA_NODES = [
  { id: "A", x: 65, y: 110 },
  { id: "B", x: 185, y: 46 },
  { id: "C", x: 185, y: 174 },
  { id: "D", x: 325, y: 46 },
  { id: "E", x: 325, y: 174 },
  { id: "F", x: 445, y: 110 },
];

const DIJKSTRA_EDGES = [
  { from: "A", to: "B", w: 4 },
  { from: "A", to: "C", w: 2 },
  { from: "C", to: "B", w: 1 },
  { from: "B", to: "D", w: 5 },
  { from: "C", to: "E", w: 8 },
  { from: "D", to: "E", w: 2 },
  { from: "D", to: "F", w: 3 },
  { from: "E", to: "F", w: 1 },
];

function buildDijkstraTrace() {
  const adj = Object.fromEntries(DIJKSTRA_NODES.map((n) => [n.id, []]));
  DIJKSTRA_EDGES.forEach(({ from, to, w }) => {
    adj[from].push({ to, w });
    adj[to].push({ to: from, w });
  });
  const dist = Object.fromEntries(DIJKSTRA_NODES.map((n) => [n.id, Infinity]));
  dist.A = 0;
  const finalized = [];
  const pq = [{ id: "A", d: 0 }];
  const frames = [];

  const pushFrame = (caption, extra = {}) => {
    frames.push({
      dist: { ...dist },
      finalized: [...finalized],
      pq: [...pq].sort((a, b) => a.d - b.d).slice(0, 6),
      activeNode: null,
      activeEdge: null,
      relaxedEdge: null,
      caption,
      ...extra,
    });
  };

  pushFrame("Initialize dist[A] = 0 and all other distances to ∞. Seed min-heap with (0, A).");

  while (pq.length > 0) {
    pq.sort((a, b) => a.d - b.d);
    const { id: u, d } = pq.shift();
    if (finalized.includes(u) || d > dist[u]) continue;
    finalized.push(u);
    pushFrame(`Pop (${d}, ${u}) from min-heap — ${u} is now finalized at shortest distance ${d}.`, {
      activeNode: u,
    });

    for (const { to: v, w } of adj[u]) {
      if (finalized.includes(v)) continue;
      const candidate = d + w;
      if (candidate < dist[v]) {
        dist[v] = candidate;
        pq.push({ id: v, d: candidate });
        pushFrame(
          `Relax edge ${u} → ${v} (w=${w}): dist[${v}] improves to ${candidate} (${d} + ${w}).`,
          {
            activeNode: u,
            relaxedEdge: [u, v],
          }
        );
      }
    }
  }

  pushFrame("Priority queue is empty — all shortest distances from source A are finalized.");
  return frames;
}

function buildQuickSortTrace() {
  const arr = [7, 3, 9, 2, 6, 4, 8, 1];
  const sorted = new Set();
  const frames = [
    {
      arr: [...arr],
      range: [0, arr.length - 1],
      pivot: null,
      compare: [],
      swapped: [],
      sorted: [],
      caption: "Initial unsorted array [7, 3, 9, 2, 6, 4, 8, 1]. Begin Quick Sort on [0..7].",
    },
  ];

  const qs = (l, r) => {
    if (l > r) return;
    if (l === r) {
      sorted.add(l);
      frames.push({
        arr: [...arr],
        range: [l, r],
        pivot: null,
        compare: [],
        swapped: [],
        sorted: [...sorted],
        caption: `Single element arr[${l}] = ${arr[l]} is already in its final sorted position.`,
      });
      return;
    }
    const pivotVal = arr[r];
    let i = l;
    frames.push({
      arr: [...arr],
      range: [l, r],
      pivot: r,
      compare: [],
      swapped: [],
      sorted: [...sorted],
      caption: `Partition [${l}..${r}] around pivot arr[${r}] = ${pivotVal}.`,
    });

    for (let j = l; j < r; j++) {
      if (arr[j] < pivotVal) {
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          frames.push({
            arr: [...arr],
            range: [l, r],
            pivot: r,
            compare: [i, j],
            swapped: [i, j],
            sorted: [...sorted],
            caption: `arr[${j}] < ${pivotVal}: swap index ${i} and ${j} to grow the left partition.`,
          });
        }
        i++;
      } else {
        frames.push({
          arr: [...arr],
          range: [l, r],
          pivot: r,
          compare: [j, r],
          swapped: [],
          sorted: [...sorted],
          caption: `arr[${j}] = ${arr[j]} ≥ ${pivotVal}: keep in right partition.`,
        });
      }
    }
    [arr[i], arr[r]] = [arr[r], arr[i]];
    sorted.add(i);
    frames.push({
      arr: [...arr],
      range: [l, r],
      pivot: i,
      compare: [],
      swapped: [i, r],
      sorted: [...sorted],
      caption: `Place pivot ${pivotVal} at index ${i}. Elements left are < ${pivotVal}, right are ≥ ${pivotVal}.`,
    });
    qs(l, i - 1);
    qs(i + 1, r);
  };

  qs(0, arr.length - 1);
  frames.push({
    arr: [...arr],
    range: [0, arr.length - 1],
    pivot: null,
    compare: [],
    swapped: [],
    sorted: arr.map((_, idx) => idx),
    caption: "All recursive partitions complete — array is completely sorted.",
  });
  return frames;
}

function buildMergeSortTrace() {
  const arr = [8, 3, 6, 2, 7, 1, 5, 4];
  const frames = [
    {
      arr: [...arr],
      range: [0, 7],
      pivot: null,
      compare: [],
      swapped: [],
      sorted: [],
      caption: "Initial array [8, 3, 6, 2, 7, 1, 5, 4]. Split recursively until subarrays have size 1.",
    },
  ];

  const ms = (l, r) => {
    if (l >= r) return;
    const m = Math.floor((l + r) / 2);
    ms(l, m);
    ms(m + 1, r);
    const left = arr.slice(l, m + 1);
    const right = arr.slice(m + 1, r + 1);
    frames.push({
      arr: [...arr],
      range: [l, r],
      pivot: m,
      compare: [],
      swapped: [],
      sorted: [],
      caption: `Merge sorted halves [${left.join(", ")}] and [${right.join(", ")}] into range [${l}..${r}].`,
    });
    let i = 0;
    let j = 0;
    let k = l;
    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) {
        arr[k] = left[i++];
      } else {
        arr[k] = right[j++];
      }
      frames.push({
        arr: [...arr],
        range: [l, r],
        pivot: null,
        compare: [k],
        swapped: [k],
        sorted: [],
        caption: `Write smaller head value ${arr[k]} at index ${k}.`,
      });
      k++;
    }
    while (i < left.length) arr[k++] = left[i++];
    while (j < right.length) arr[k++] = right[j++];
    if (r - l >= 1) {
      const doneIndices = Array.from({ length: r - l + 1 }, (_, x) => l + x);
      frames.push({
        arr: [...arr],
        range: [l, r],
        pivot: null,
        compare: [],
        swapped: [],
        sorted: doneIndices,
        caption: `Subarray [${l}..${r}] merged in sorted order: [${arr.slice(l, r + 1).join(", ")}].`,
      });
    }
  };

  ms(0, arr.length - 1);
  return frames;
}

function buildBinarySearchTrace() {
  const arr = [4, 9, 14, 21, 27, 33, 41, 48, 56];
  const target = 33;
  let lo = 0;
  let hi = arr.length - 1;
  const frames = [
    {
      arr,
      target,
      lo,
      hi,
      mid: null,
      found: false,
      caption: `Search for target ${target} across sorted indices [${lo}..${hi}].`,
    },
  ];
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (arr[mid] === target) {
      frames.push({
        arr,
        target,
        lo,
        hi,
        mid,
        found: true,
        caption: `Inspect mid=${mid}: arr[${mid}] = ${arr[mid]} matches target ${target}! Search complete.`,
      });
      break;
    } else if (arr[mid] < target) {
      frames.push({
        arr,
        target,
        lo,
        hi,
        mid,
        found: false,
        caption: `Inspect mid=${mid}: arr[${mid}] = ${arr[mid]} < ${target}. Discard left half [${lo}..${mid}] and set lo = ${mid + 1}.`,
      });
      lo = mid + 1;
    } else {
      frames.push({
        arr,
        target,
        lo,
        hi,
        mid,
        found: false,
        caption: `Inspect mid=${mid}: arr[${mid}] = ${arr[mid]} > ${target}. Discard right half [${mid}..${hi}] and set hi = ${mid - 1}.`,
      });
      hi = mid - 1;
    }
  }
  return frames;
}

function buildSlidingWindowTrace() {
  const arr = [2, 1, 5, 1, 3, 2, 4];
  const k = 3;
  let sum = 0;
  let best = -Infinity;
  let bestRange = [0, k - 1];
  const frames = [];

  for (let r = 0; r < arr.length; r++) {
    sum += arr[r];
    if (r >= k) sum -= arr[r - k];
    if (r < k - 1) {
      frames.push({
        arr,
        l: 0,
        r,
        sum,
        best: best === -Infinity ? null : best,
        bestRange,
        k,
        caption: `Expand right pointer to r=${r} (add ${arr[r]}). Window size is ${r + 1}/${k}, sum = ${sum}.`,
      });
    } else {
      const l = r - k + 1;
      const improved = sum > best;
      if (improved) {
        best = sum;
        bestRange = [l, r];
      }
      frames.push({
        arr,
        l,
        r,
        sum,
        best,
        bestRange,
        k,
        caption:
          r === k - 1
            ? `First full window [${l}..${r}] has sum = ${sum}. Initialize best = ${best}.`
            : `Slide window to [${l}..${r}] (−${arr[l - 1]}, +${arr[r]}): sum = ${sum}.${
                improved ? ` New best sum: ${best}!` : ` Best stays ${best}.`
              }`,
      });
    }
  }
  return frames;
}

function buildKmpTrace() {
  const text = "ABABABCA";
  const pat = "ABABC";
  const lps = [0, 0, 1, 2, 0];
  const frames = [
    {
      text,
      pat,
      lps,
      offset: 0,
      matchLen: 0,
      mismatchIdx: null,
      found: false,
      caption: `Precomputed LPS array for "${pat}" is [${lps.join(", ")}]. Align pattern at index 0.`,
    },
  ];
  let i = 0;
  let j = 0;
  while (i < text.length) {
    if (text[i] === pat[j]) {
      i++;
      j++;
      if (j === pat.length) {
        frames.push({
          text,
          pat,
          lps,
          offset: i - j,
          matchLen: j,
          mismatchIdx: null,
          found: true,
          caption: `All ${pat.length} characters matched! Pattern found at text index ${i - j}.`,
        });
        break;
      } else {
        frames.push({
          text,
          pat,
          lps,
          offset: i - j,
          matchLen: j,
          mismatchIdx: null,
          found: false,
          caption: `Match at text[${i - 1}] = pat[${j - 1}] = '${pat[j - 1]}'. Advance both pointers (matched ${j}/${pat.length}).`,
        });
      }
    } else {
      frames.push({
        text,
        pat,
        lps,
        offset: i - j,
        matchLen: j,
        mismatchIdx: j,
        found: false,
        caption: `Mismatch at text[${i}]='${text[i]}' vs pat[${j}]='${pat[j]}'. Fall back j = lps[${j - 1}] = ${j > 0 ? lps[j - 1] : 0} without moving text pointer.`,
      });
      if (j > 0) j = lps[j - 1];
      else i++;
    }
  }
  return frames;
}

function buildFloydTrace() {
  const nodes = ["0", "1", "2", "3"];
  const edges = [
    [0, 1, 3],
    [0, 3, 10],
    [1, 2, 2],
    [2, 3, 1],
    [3, 0, 5],
  ];
  const INF = 999;
  const dist = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => (i === j ? 0 : INF))
  );
  edges.forEach(([u, v, w]) => {
    dist[u][v] = w;
  });
  const clone = (m) => m.map((r) => [...r]);
  const frames = [
    {
      nodes,
      edges,
      dist: clone(dist),
      k: null,
      updated: null,
      caption: "Initial adjacency matrix. Direct edge weights fill dist[i][j]; ∞ means no direct edge.",
    },
  ];
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (dist[i][k] < INF && dist[k][j] < INF && dist[i][k] + dist[k][j] < dist[i][j]) {
          const prev = dist[i][j] === INF ? "∞" : dist[i][j];
          dist[i][j] = dist[i][k] + dist[k][j];
          frames.push({
            nodes,
            edges,
            dist: clone(dist),
            k,
            updated: [i, j],
            caption: `Waypoint k=${k}: path ${i} → ${k} → ${j} improves dist[${i}][${j}] from ${prev} to ${dist[i][j]} (${dist[i][k]} + ${dist[k][j]}).`,
          });
        }
      }
    }
  }
  frames.push({
    nodes,
    edges,
    dist: clone(dist),
    k: null,
    updated: null,
    caption: "All intermediate waypoints processed — matrix now holds all-pairs shortest paths.",
  });
  return frames;
}

function buildKnapsackTrace() {
  const items = [
    { label: "I1", wt: 2, val: 3 },
    { label: "I2", wt: 3, val: 4 },
    { label: "I3", wt: 4, val: 5 },
    { label: "I4", wt: 5, val: 8 },
  ];
  const W = 7;
  const rows = items.length;
  const dp = Array.from({ length: rows + 1 }, () => Array(W + 1).fill(0));
  const clone = (m) => m.map((r) => [...r]);
  const frames = [
    {
      items,
      W,
      dp: clone(dp),
      cell: null,
      skipCell: null,
      takeCell: null,
      caption: "Base row 0: with 0 items, max value is 0 for every capacity w = 0..7.",
    },
  ];
  for (let i = 1; i <= rows; i++) {
    const { label, wt, val } = items[i - 1];
    for (let w = 0; w <= W; w++) {
      const skip = dp[i - 1][w];
      const canTake = w >= wt;
      const take = canTake ? dp[i - 1][w - wt] + val : -1;
      dp[i][w] = Math.max(skip, take);
      if (canTake && (take > skip || w === W)) {
        frames.push({
          items,
          W,
          dp: clone(dp),
          cell: [i, w],
          skipCell: [i - 1, w],
          takeCell: [i - 1, w - wt],
          caption: `${label} (wt=${wt}, val=${val}) at w=${w}: max(skip=${skip}, take=${dp[i - 1][w - wt]}+${val}=${take}) = ${dp[i][w]}.`,
        });
      }
    }
  }
  frames.push({
    items,
    W,
    dp: clone(dp),
    cell: [rows, W],
    skipCell: null,
    takeCell: null,
    caption: `Optimal value for capacity ${W} is dp[${rows}][${W}] = ${dp[rows][W]} (take I1 + I4: weight 2+5=7, value 3+8=11).`,
  });
  return frames;
}

function buildActivityTrace() {
  const intervals = [
    { id: "A", start: 1, end: 4 },
    { id: "B", start: 3, end: 5 },
    { id: "C", start: 0, end: 6 },
    { id: "D", start: 5, end: 7 },
    { id: "E", start: 3, end: 9 },
    { id: "F", start: 6, end: 10 },
    { id: "G", start: 8, end: 11 },
  ];
  const accepted = [];
  const rejected = [];
  let lastEnd = 0;
  const frames = [
    {
      intervals,
      accepted: [],
      rejected: [],
      active: null,
      lastEnd: 0,
      caption: "Intervals sorted by earliest finish time. Sweep left to right greedily.",
    },
  ];
  intervals.forEach((iv) => {
    if (iv.start >= lastEnd) {
      accepted.push(iv.id);
      lastEnd = iv.end;
      frames.push({
        intervals,
        accepted: [...accepted],
        rejected: [...rejected],
        active: iv.id,
        lastEnd,
        caption: `Pick ${iv.id} [${iv.start}, ${iv.end}] — starts at ${iv.start} ≥ previous end. New lastEnd = ${lastEnd}.`,
      });
    } else {
      rejected.push(iv.id);
      frames.push({
        intervals,
        accepted: [...accepted],
        rejected: [...rejected],
        active: iv.id,
        lastEnd,
        caption: `Skip ${iv.id} [${iv.start}, ${iv.end}] — overlaps because ${iv.start} < lastEnd (${lastEnd}).`,
      });
    }
  });
  frames.push({
    intervals,
    accepted: [...accepted],
    rejected: [...rejected],
    active: null,
    lastEnd,
    caption: `Maximum compatible schedule found: ${accepted.length} activities (${accepted.join(" → ")}).`,
  });
  return frames;
}

const LCA_NODES = [
  { id: 0, x: 255, y: 32, d: 0, p: 0 },
  { id: 1, x: 145, y: 92, d: 1, p: 0 },
  { id: 2, x: 365, y: 92, d: 1, p: 0 },
  { id: 3, x: 85, y: 152, d: 2, p: 1 },
  { id: 4, x: 205, y: 152, d: 2, p: 1 },
  { id: 5, x: 365, y: 152, d: 2, p: 2 },
  { id: 6, x: 85, y: 206, d: 3, p: 3 },
  { id: 7, x: 205, y: 206, d: 3, p: 4 },
];

function buildLcaTrace() {
  return [
    {
      u: 6,
      v: 5,
      visited: [],
      lca: null,
      caption: "Query LCA(6, 5). depths: depth[6] = 3, depth[5] = 2. Must equalize depths first.",
    },
    {
      u: 3,
      v: 5,
      visited: [6],
      lca: null,
      caption: "Lift deeper node 6 by 2⁰ = 1 step → node 3. Now both u=3 and v=5 are at depth 2.",
    },
    {
      u: 1,
      v: 2,
      visited: [6, 3, 5],
      lca: null,
      caption: "Check parents: up[3][0]=1 ≠ up[5][0]=2, so jump both upward together to u=1, v=2.",
    },
    {
      u: 1,
      v: 2,
      visited: [6, 3, 5, 1, 2],
      lca: 0,
      caption: "Now up[1][0] = 0 == up[2][0] = 0! Return shared parent node 0 as LCA(6, 5).",
    },
  ];
}

function buildNQueensTrace() {
  const n = 4;
  const board = Array(n).fill(-1);
  const cols = new Set();
  const d1 = new Set();
  const d2 = new Set();
  const frames = [
    {
      board: [...board],
      tryCell: null,
      conflict: false,
      solved: false,
      caption: "Start 4×4 N-Queens at row 0. Place one queen per row while tracking cols & diagonals.",
    },
  ];
  let solved = false;
  const dfs = (r) => {
    if (solved) return;
    if (r === n) {
      solved = true;
      frames.push({
        board: [...board],
        tryCell: null,
        conflict: false,
        solved: true,
        caption: `Valid 4-Queens solution found: columns [${board.join(", ")}] with zero attacks!`,
      });
      return;
    }
    for (let c = 0; c < n; c++) {
      if (solved) return;
      const blocked = cols.has(c) || d1.has(r - c) || d2.has(r + c);
      if (blocked) {
        if (frames.length < 18) {
          frames.push({
            board: [...board],
            tryCell: [r, c],
            conflict: true,
            solved: false,
            caption: `Prune (${r}, ${c}): conflicts with an occupied column or diagonal.`,
          });
        }
        continue;
      }
      cols.add(c);
      d1.add(r - c);
      d2.add(r + c);
      board[r] = c;
      frames.push({
        board: [...board],
        tryCell: [r, c],
        conflict: false,
        solved: false,
        caption: `Place queen at row ${r}, col ${c}. Recurse to row ${r + 1}.`,
      });
      dfs(r + 1);
      if (solved) return;
      cols.delete(c);
      d1.delete(r - c);
      d2.delete(r + c);
      board[r] = -1;
      frames.push({
        board: [...board],
        tryCell: [r, c],
        conflict: true,
        solved: false,
        caption: `Dead end below (${r}, ${c}): backtrack and remove queen from row ${r}.`,
      });
    }
  };
  dfs(0);
  return frames;
}

function buildSieveTrace() {
  const N = 25;
  const isPrime = new Array(N + 1).fill(true);
  isPrime[0] = false;
  isPrime[1] = false;
  const frames = [
    {
      N,
      isPrime: [...isPrime],
      currentP: null,
      markedNow: [],
      done: false,
      caption: "Initialize numbers 2..25 as unmarked prime candidates. Sweep p from 2 up to √25 = 5.",
    },
  ];
  for (let p = 2; p * p <= N; p++) {
    if (!isPrime[p]) continue;
    const newly = [];
    for (let m = p * p; m <= N; m += p) {
      if (isPrime[m]) {
        isPrime[m] = false;
        newly.push(m);
      }
    }
    frames.push({
      N,
      isPrime: [...isPrime],
      currentP: p,
      markedNow: newly,
      done: false,
      caption: `p = ${p} is prime. Cross out unmarked multiples starting at p² = ${p * p}: [${newly.join(", ")}].`,
    });
  }
  const primes = isPrime.map((v, i) => (v ? i : -1)).filter((i) => i !== -1);
  frames.push({
    N,
    isPrime: [...isPrime],
    currentP: null,
    markedNow: [],
    done: true,
    caption: `Done! Found ${primes.length} primes ≤ 25: ${primes.join(", ")}.`,
  });
  return frames;
}

function getTraceForAlgo(algo) {
  switch (algo.visualizerType) {
    case "dijkstra":
      return buildDijkstraTrace();
    case "quicksort":
      return buildQuickSortTrace();
    case "mergesort":
      return buildMergeSortTrace();
    case "binarysearch":
      return buildBinarySearchTrace();
    case "sliding":
      return buildSlidingWindowTrace();
    case "kmp":
      return buildKmpTrace();
    case "floyd":
      return buildFloydTrace();
    case "knapsack":
      return buildKnapsackTrace();
    case "activity":
      return buildActivityTrace();
    case "lca":
      return buildLcaTrace();
    case "nqueens":
      return buildNQueensTrace();
    case "sieve":
      return buildSieveTrace();
    default:
      return [];
  }
}

// ─── Interactive Visualizer Stages ────────────────────────────────────────────

function BarsStage({ frame }) {
  const maxVal = Math.max(...frame.arr, 1);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#6E7685]">
        <span>
          active range:{" "}
          <span className="font-semibold text-[#111317]">
            [{frame.range[0]}..{frame.range[1]}]
          </span>
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-none bg-[#D97706]" /> pivot/mid
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-none bg-[#2563EB]" /> active
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-none bg-[#10B981]" /> sorted
          </span>
        </div>
      </div>

      <div className="flex items-end justify-center gap-2 sm:gap-3 h-44 px-2 pt-4 pb-1 rounded-none bg-white border border-stone-200/80">
        {frame.arr.map((val, idx) => {
          const inRange = idx >= frame.range[0] && idx <= frame.range[1];
          const isPivot = frame.pivot === idx;
          const isSwapped = frame.swapped?.includes(idx);
          const isCompare = frame.compare?.includes(idx);
          const isSorted = frame.sorted?.includes(idx);

          let barColor = "bg-[#111317]/80";
          if (isSorted) barColor = "bg-[#10B981]";
          else if (isPivot) barColor = "bg-[#D97706]";
          else if (isSwapped) barColor = "bg-[#F15A29]";
          else if (isCompare) barColor = "bg-[#2563EB]";
          else if (!inRange) barColor = "bg-stone-200";

          return (
            <div key={idx} className="flex-1 max-w-[44px] flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="font-mono text-[11px] font-semibold text-[#111317] tabular-nums">
                {val}
              </span>
              <div
                className={`w-full rounded-none transition-all duration-300 ${barColor}`}
                style={{ height: `${Math.max(16, (val / maxVal) * 100)}%` }}
              />
              <span className="font-mono text-[10px] text-[#6E7685] tabular-nums">
                {idx}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BinarySearchStage({ frame }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#6E7685]">
        <span>
          target: <span className="font-semibold text-[#111317]">{frame.target}</span>
        </span>
        <span>
          bounds: <span className="font-semibold text-[#2563EB]">lo={frame.lo}</span> ·{" "}
          <span className="font-semibold text-[#D97706]">
            mid={frame.mid ?? "—"}
          </span>{" "}
          · <span className="font-semibold text-[#2563EB]">hi={frame.hi}</span>
        </span>
      </div>

      <div className="grid grid-cols-9 gap-1.5 sm:gap-2 p-3 sm:p-4 rounded-none bg-white border border-stone-200/80">
        {frame.arr.map((val, idx) => {
          const inWindow = idx >= frame.lo && idx <= frame.hi;
          const isMid = idx === frame.mid;
          const isFound = isMid && frame.found;
          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div
                className={`w-full aspect-square rounded-none border flex items-center justify-center font-mono text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  isFound
                    ? "bg-[#10B981] text-white border-[#059669] scale-105 shadow-sm"
                    : isMid
                    ? "bg-[#FEF3C7] text-[#92400E] border-[#D97706] scale-105"
                    : inWindow
                    ? "bg-[#EFF6FF] text-[#111317] border-[#93C5FD]"
                    : "bg-stone-100/70 text-[#9CA3AF] border-stone-200/60 opacity-60"
                }`}
              >
                {val}
              </div>
              <span className="font-mono text-[10px] text-[#6E7685]">{idx}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SlidingWindowStage({ frame }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <span className="text-[#6E7685]">
          window [{frame.l}..{frame.r}] · sum ={" "}
          <span className="font-semibold text-[#2563EB]">{frame.sum}</span>
        </span>
        <span className="text-[#6E7685]">
          best sum (k={frame.k}):{" "}
          <span className="font-semibold text-[#047857]">{frame.best ?? "—"}</span>
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2 p-4 rounded-none bg-white border border-stone-200/80">
        {frame.arr.map((val, idx) => {
          const inWin = idx >= frame.l && idx <= frame.r;
          const isBest = frame.best !== null && idx >= frame.bestRange[0] && idx <= frame.bestRange[1];
          return (
            <div key={idx} className="flex flex-col items-center gap-1.5">
              <div
                className={`w-full aspect-square rounded-none border-2 flex items-center justify-center font-mono text-sm font-semibold transition-all duration-200 ${
                  inWin
                    ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#2563EB] shadow-xs"
                    : isBest
                    ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                    : "bg-[#F7F5F0] text-[#525866] border-stone-200"
                }`}
              >
                {val}
              </div>
              <span className="font-mono text-[10px] text-[#6E7685]">
                {idx === frame.l ? "L" : idx === frame.r ? "R" : idx}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function KmpStage({ frame }) {
  return (
    <div className="space-y-3 p-4 rounded-none bg-white border border-stone-200/80 overflow-x-auto">
      <div className="min-w-[320px] space-y-2">
        <div className="flex items-center gap-1.5">
          <span className="w-12 font-mono text-[10px] uppercase tracking-wider text-[#6E7685]">
            Text
          </span>
          {frame.text.split("").map((ch, idx) => (
            <div
              key={idx}
              className="w-8 h-8 rounded-none border border-stone-200 bg-[#F7F5F0] flex items-center justify-center font-mono text-xs font-semibold text-[#111317]"
            >
              {ch}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="w-12 font-mono text-[10px] uppercase tracking-wider text-[#6E7685]">
            Pat
          </span>
          {Array.from({ length: frame.offset }).map((_, k) => (
            <div key={`pad-${k}`} className="w-8 h-8 shrink-0" />
          ))}
          {frame.pat.split("").map((ch, idx) => {
            const isMatched = idx < frame.matchLen;
            const isMismatch = frame.mismatchIdx === idx;
            return (
              <div
                key={idx}
                className={`w-8 h-8 rounded-none border flex items-center justify-center font-mono text-xs font-semibold transition-colors ${
                  frame.found
                    ? "bg-[#10B981] text-white border-[#059669]"
                    : isMismatch
                    ? "bg-[#FFE4E6] text-[#BE123C] border-[#F43F5E]"
                    : isMatched
                    ? "bg-[#ECFDF5] text-[#047857] border-[#10B981]"
                    : "bg-white text-[#525866] border-stone-300"
                }`}
              >
                {ch}
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-stone-100 flex items-center gap-1.5">
          <span className="w-12 font-mono text-[10px] uppercase tracking-wider text-[#6E7685]">
            LPS
          </span>
          {frame.lps.map((v, idx) => (
            <div
              key={idx}
              className="w-8 h-7 rounded-none border border-[#E5E0D5] bg-[#FAF8F4] flex items-center justify-center font-mono text-[11px] font-semibold text-[#B45309]"
            >
              {v}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DijkstraStage({ frame }) {
  const nodeMap = Object.fromEntries(DIJKSTRA_NODES.map((n) => [n.id, n]));
  const isRelaxed = (a, b) =>
    frame.relaxedEdge &&
    ((frame.relaxedEdge[0] === a && frame.relaxedEdge[1] === b) ||
      (frame.relaxedEdge[0] === b && frame.relaxedEdge[1] === a));

  return (
    <div className="space-y-3">
      <div className="rounded-none bg-white border border-stone-200/80 p-3">
        <svg viewBox="0 0 510 220" className="w-full h-44 sm:h-48" aria-label="Dijkstra shortest path graph">
          {DIJKSTRA_EDGES.map(({ from, to, w }) => {
            const a = nodeMap[from];
            const b = nodeMap[to];
            const relaxed = isRelaxed(from, to);
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            return (
              <g key={`${from}-${to}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={relaxed ? "#F15A29" : "#CBD5E1"}
                  strokeWidth={relaxed ? 3.5 : 2}
                />
                <rect
                  x={mx - 11}
                  y={my - 9}
                  width="22"
                  height="18"
                  rx="0"
                  fill={relaxed ? "#FFF1EC" : "#FFFFFF"}
                  stroke={relaxed ? "#F15A29" : "#E2E8F0"}
                />
                <text
                  x={mx}
                  y={my + 4}
                  textAnchor="middle"
                  className="font-mono text-[10px] font-semibold"
                  fill={relaxed ? "#C2410C" : "#475569"}
                >
                  {w}
                </text>
              </g>
            );
          })}

          {DIJKSTRA_NODES.map((n) => {
            const isFin = frame.finalized.includes(n.id);
            const isActive = frame.activeNode === n.id;
            const dVal = frame.dist[n.id] === Infinity ? "∞" : frame.dist[n.id];
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="20"
                  fill={isActive ? "#FEF3C7" : isFin ? "#ECFDF5" : "#FFFFFF"}
                  stroke={isActive ? "#D97706" : isFin ? "#10B981" : "#111317"}
                  strokeWidth={isActive || isFin ? 2.5 : 1.75}
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className="font-display text-xs font-bold"
                  fill="#111317"
                >
                  {n.id}
                </text>
                <rect
                  x={n.x - 16}
                  y={n.y + 22}
                  width="32"
                  height="16"
                  rx="0"
                  fill={dVal === "∞" ? "#F1F5F9" : "#111317"}
                />
                <text
                  x={n.x}
                  y={n.y + 33}
                  textAnchor="middle"
                  className="font-mono text-[10px] font-semibold"
                  fill={dVal === "∞" ? "#64748B" : "#FFFFFF"}
                >
                  {dVal}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
        <span className="text-[#6E7685] mr-1">Min-Heap:</span>
        {frame.pq.length === 0 ? (
          <span className="text-[#047857] font-semibold">empty (complete)</span>
        ) : (
          frame.pq.map((item, i) => (
            <span
              key={`${item.id}-${item.d}-${i}`}
              className="rounded-none bg-white border border-stone-200 px-2 py-0.5 text-[#111317]"
            >
              ({item.d}, {item.id})
            </span>
          ))
        )}
      </div>
    </div>
  );
}

function FloydStage({ frame }) {
  const INF = 999;
  const coords = [
    { id: 0, x: 46, y: 34 },
    { id: 1, x: 146, y: 34 },
    { id: 2, x: 146, y: 120 },
    { id: 3, x: 46, y: 120 },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 rounded-none bg-white border border-stone-200/80">
      <div className="sm:col-span-5 flex justify-center">
        <svg viewBox="0 0 192 155" className="w-44 h-36" aria-label="Floyd-Warshall directed graph">
          <defs>
            <marker
              id="fw-arrow"
              viewBox="0 0 10 10"
              refX="23"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#94A3B8" />
            </marker>
          </defs>
          {frame.edges.map(([u, v, w]) => {
            const a = coords[u];
            const b = coords[v];
            const isOpposite = u === 0 && v === 3;
            const isReverse = u === 3 && v === 0;
            if (isOpposite || isReverse) {
              const cx = isOpposite ? 70 : 22;
              const cy = (a.y + b.y) / 2;
              const lx = isOpposite ? 76 : 16;
              return (
                <g key={`${u}-${v}`}>
                  <path
                    d={`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="1.6"
                    markerEnd="url(#fw-arrow)"
                  />
                  <text
                    x={lx}
                    y={cy + 3}
                    textAnchor="middle"
                    className="font-mono text-[9px] font-semibold"
                    fill="#475569"
                  >
                    {w}
                  </text>
                </g>
              );
            }
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const ox = a.x === b.x ? 10 : 0;
            const oy = a.y === b.y ? (a.y < 80 ? -8 : 12) : 0;
            return (
              <g key={`${u}-${v}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#94A3B8"
                  strokeWidth="1.6"
                  markerEnd="url(#fw-arrow)"
                />
                <text
                  x={mx + ox}
                  y={my + oy}
                  textAnchor="middle"
                  className="font-mono text-[9px] font-semibold"
                  fill="#475569"
                >
                  {w}
                </text>
              </g>
            );
          })}
          {coords.map((n) => {
            const isK = frame.k === n.id;
            return (
              <g key={`n-${n.id}`}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="16"
                  fill={isK ? "#FEF3C7" : "#FFFFFF"}
                  stroke={isK ? "#D97706" : "#111317"}
                  strokeWidth="2"
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className="font-mono text-xs font-bold"
                  fill="#111317"
                >
                  {n.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="sm:col-span-7 overflow-x-auto">
        <div className="text-[11px] font-mono text-[#6E7685] mb-2">
          distance matrix · intermediate vertex k ={" "}
          <span className="font-semibold text-[#B45309]">{frame.k ?? "done"}</span>
        </div>
        <table className="w-full border-collapse font-mono text-xs text-center">
          <thead>
            <tr>
              <th className="p-1 text-[#6E7685]">i\j</th>
              {[0, 1, 2, 3].map((j) => (
                <th key={j} className="p-1 text-[#6E7685]">
                  {j}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {frame.dist.map((row, i) => (
              <tr key={i}>
                <th className="p-1 text-[#6E7685]">{i}</th>
                {row.map((val, j) => {
                  const isUpd = frame.updated && frame.updated[0] === i && frame.updated[1] === j;
                  return (
                    <td
                      key={j}
                      className={`p-1.5 border border-stone-200 rounded-none font-semibold transition-colors ${
                        isUpd
                          ? "bg-[#FEF3C7] text-[#92400E]"
                          : i === j
                          ? "bg-[#F7F5F0] text-[#6E7685]"
                          : "bg-white text-[#111317]"
                      }`}
                    >
                      {val === INF ? "∞" : val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KnapsackStage({ frame }) {
  return (
    <div className="p-3 sm:p-4 rounded-none bg-white border border-stone-200/80 overflow-x-auto">
      <table className="w-full min-w-[380px] border-collapse font-mono text-xs text-center">
        <thead>
          <tr>
            <th className="p-1.5 text-left text-[10px] uppercase text-[#6E7685]">Item \ Cap</th>
            {Array.from({ length: frame.W + 1 }).map((_, w) => (
              <th key={w} className="p-1.5 text-[#6E7685]">
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {frame.dp.map((row, i) => {
            const label = i === 0 ? "Ø" : `${frame.items[i - 1].label} (${frame.items[i - 1].wt}w/${frame.items[i - 1].val}v)`;
            return (
              <tr key={i}>
                <th className="p-1.5 text-left font-medium text-[11px] text-[#525866] whitespace-nowrap">
                  {label}
                </th>
                {row.map((val, w) => {
                  const isCurr = frame.cell && frame.cell[0] === i && frame.cell[1] === w;
                  const isSkip = frame.skipCell && frame.skipCell[0] === i && frame.skipCell[1] === w;
                  const isTake = frame.takeCell && frame.takeCell[0] === i && frame.takeCell[1] === w;
                  return (
                    <td
                      key={w}
                      className={`p-1.5 border border-stone-200 font-semibold transition-colors ${
                        isCurr
                          ? "bg-[#111317] text-white"
                          : isTake
                          ? "bg-[#ECFDF5] text-[#047857] border-[#10B981]"
                          : isSkip
                          ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#60A5FA]"
                          : "bg-white text-[#111317]"
                      }`}
                    >
                      {val}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="mt-2.5 flex flex-wrap gap-4 text-[10px] font-mono text-[#6E7685]">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-none bg-[#111317]" /> current cell
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-none bg-[#EFF6FF] border border-[#60A5FA]" /> skip (i−1, w)
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-none bg-[#ECFDF5] border border-[#10B981]" /> take (i−1, w−wt)
        </span>
      </div>
    </div>
  );
}

function ActivityStage({ frame }) {
  const maxT = 12;
  return (
    <div className="p-4 rounded-none bg-white border border-stone-200/80 space-y-2.5">
      <div className="relative space-y-2">
        {frame.lastEnd > 0 && (
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 w-px border-l border-dashed border-[#D97706] z-10 pointer-events-none"
            style={{ left: `calc(2rem + (100% - 2rem) * ${frame.lastEnd / maxT})` }}
          />
        )}
        {frame.intervals.map((iv) => {
          const isAcc = frame.accepted.includes(iv.id);
          const isRej = frame.rejected.includes(iv.id);
          const isAct = frame.active === iv.id;
          return (
            <div key={iv.id} className="flex items-center gap-2">
              <span className="w-6 font-mono text-[11px] font-semibold text-[#525866]">
                {iv.id}
              </span>
              <div className="relative flex-1 h-5 rounded-none bg-[#F7F5F0]">
                <div
                  className={`absolute top-0.5 bottom-0.5 rounded-none flex items-center justify-center font-mono text-[10px] font-semibold transition-all duration-200 ${
                    isAcc
                      ? "bg-[#10B981] text-white"
                      : isRej
                      ? "bg-stone-200 text-[#6E7685] line-through"
                      : isAct
                      ? "bg-[#D97706] text-white"
                      : "bg-[#111317]/15 text-[#111317]"
                  }`}
                  style={{
                    left: `${(iv.start / maxT) * 100}%`,
                    width: `${((iv.end - iv.start) / maxT) * 100}%`,
                  }}
                >
                  {iv.start}–{iv.end}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between pl-8 font-mono text-[10px] text-[#6E7685]">
        {[0, 3, 6, 9, 12].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
}

function LcaStage({ frame }) {
  const map = Object.fromEntries(LCA_NODES.map((n) => [n.id, n]));
  return (
    <div className="p-3 rounded-none bg-white border border-stone-200/80">
      <svg viewBox="0 0 460 232" className="w-full h-48" aria-label="Binary lifting LCA tree">
        {LCA_NODES.filter((n) => n.id !== 0).map((n) => {
          const parent = map[n.p];
          return (
            <line
              key={`e-${n.id}`}
              x1={parent.x}
              y1={parent.y}
              x2={n.x}
              y2={n.y}
              stroke="#CBD5E1"
              strokeWidth="2"
            />
          );
        })}
        {LCA_NODES.map((n) => {
          const isLca = frame.lca === n.id;
          const isU = frame.u === n.id;
          const isV = frame.v === n.id;
          const isVis = frame.visited.includes(n.id);
          return (
            <g key={n.id}>
              <circle
                cx={n.x}
                cy={n.y}
                r="17"
                fill={
                  isLca
                    ? "#10B981"
                    : isU || isV
                    ? "#FEF3C7"
                    : isVis
                    ? "#EFF6FF"
                    : "#FFFFFF"
                }
                stroke={
                  isLca
                    ? "#059669"
                    : isU || isV
                    ? "#D97706"
                    : isVis
                    ? "#60A5FA"
                    : "#111317"
                }
                strokeWidth="2.2"
              />
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                className="font-mono text-xs font-bold"
                fill={isLca ? "#FFFFFF" : "#111317"}
              >
                {n.id}
              </text>
              {(isU || isV || isLca) && (
                <text
                  x={n.x + 24}
                  y={n.y + 4}
                  className="font-mono text-[10px] font-semibold"
                  fill={isLca ? "#047857" : "#B45309"}
                >
                  {isLca ? "LCA" : isU && isV ? "u=v" : isU ? "u" : "v"}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function NQueensStage({ frame }) {
  const n = 4;
  return (
    <div className="flex justify-center p-4 rounded-none bg-white border border-stone-200/80">
      <div className="grid grid-cols-4 gap-1 p-1.5 rounded-none bg-[#E5E0D5]">
        {Array.from({ length: n }).map((_, r) =>
          Array.from({ length: n }).map((__, c) => {
            const hasQ = frame.board[r] === c;
            const isTry = frame.tryCell && frame.tryCell[0] === r && frame.tryCell[1] === c;
            const dark = (r + c) % 2 === 1;
            return (
              <div
                key={`${r}-${c}`}
                className={`w-12 h-12 rounded-none flex items-center justify-center font-mono text-lg font-bold transition-all ${
                  isTry && frame.conflict
                    ? "bg-[#FFE4E6] text-[#BE123C] ring-2 ring-[#F43F5E]"
                    : hasQ && frame.solved
                    ? "bg-[#10B981] text-white"
                    : hasQ
                    ? "bg-[#111317] text-[#FDE68A]"
                    : dark
                    ? "bg-[#EDE8DD] text-[#525866]"
                    : "bg-white text-[#525866]"
                }`}
              >
                {hasQ ? "♛" : isTry && frame.conflict ? "×" : ""}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function SieveStage({ frame }) {
  const nums = Array.from({ length: frame.N - 1 }, (_, i) => i + 2);
  return (
    <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 p-4 rounded-none bg-white border border-stone-200/80">
      {nums.map((num) => {
        const isP = frame.currentP === num;
        const isNew = frame.markedNow.includes(num);
        const prime = frame.isPrime[num];
        return (
          <div
            key={num}
            className={`aspect-square rounded-none border flex items-center justify-center font-mono text-xs font-semibold transition-all ${
              isP
                ? "bg-[#D97706] text-white border-[#B45309] scale-105"
                : isNew
                ? "bg-[#FFE4E6] text-[#BE123C] border-[#FB7185] line-through"
                : !prime
                ? "bg-stone-100 text-[#9CA3AF] border-stone-200/70 line-through"
                : frame.done
                ? "bg-[#ECFDF5] text-[#047857] border-[#10B981]"
                : "bg-white text-[#111317] border-stone-200"
            }`}
          >
            {num}
          </div>
        );
      })}
    </div>
  );
}

function VisualizerStage({ algo }) {
  const prefersReducedMotion = useReducedMotion();
  const trace = useMemo(() => getTraceForAlgo(algo), [algo]);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const total = trace.length;
  const current = trace[Math.min(stepIdx, Math.max(0, total - 1))];

  useEffect(() => {
    if (!playing || prefersReducedMotion || total <= 1) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= total - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(timer);
  }, [playing, prefersReducedMotion, total]);

  const handleTogglePlay = () => {
    if (prefersReducedMotion) return;
    if (stepIdx >= total - 1) {
      setStepIdx(0);
      setPlaying(true);
    } else {
      setPlaying((v) => !v);
    }
  };

  const renderCanvas = () => {
    if (!current) return null;
    switch (algo.visualizerType) {
      case "quicksort":
      case "mergesort":
        return <BarsStage frame={current} />;
      case "binarysearch":
        return <BinarySearchStage frame={current} />;
      case "sliding":
        return <SlidingWindowStage frame={current} />;
      case "kmp":
        return <KmpStage frame={current} />;
      case "dijkstra":
        return <DijkstraStage frame={current} />;
      case "floyd":
        return <FloydStage frame={current} />;
      case "knapsack":
        return <KnapsackStage frame={current} />;
      case "activity":
        return <ActivityStage frame={current} />;
      case "lca":
        return <LcaStage frame={current} />;
      case "nqueens":
        return <NQueensStage frame={current} />;
      case "sieve":
        return <SieveStage frame={current} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-none bg-[#F7F5F0] border border-[#E5E0D5] p-3.5 sm:p-4 space-y-4">
        {renderCanvas()}

        {/* Playback Controls */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={Math.max(0, total - 1)}
              value={stepIdx}
              aria-label="Step progress"
              onChange={(e) => {
                setPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              className="flex-1 accent-[#D97706] cursor-pointer"
            />
            <span className="font-mono text-xs font-semibold text-[#111317] tabular-nums shrink-0">
              Step {stepIdx + 1} / {total}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Reset visualization"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(0);
                }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-none bg-white border border-stone-200 text-[#525866] hover:text-[#111317] hover:bg-stone-50 transition-colors"
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                aria-label="Step back"
                disabled={stepIdx === 0}
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-none bg-white border border-stone-200 text-[#525866] hover:text-[#111317] hover:bg-stone-50 disabled:opacity-40 transition-colors"
              >
                <SkipBack size={14} />
              </button>
              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={prefersReducedMotion}
                className="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-none bg-[#111317] text-white text-xs font-semibold hover:bg-[#D97706] disabled:opacity-50 transition-colors"
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
                {prefersReducedMotion ? "Manual Step" : playing ? "Pause" : stepIdx >= total - 1 ? "Replay" : "Play"}
              </button>
              <button
                type="button"
                aria-label="Step forward"
                disabled={stepIdx >= total - 1}
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((i) => Math.min(total - 1, i + 1));
                }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-none bg-white border border-stone-200 text-[#525866] hover:text-[#111317] hover:bg-stone-50 disabled:opacity-40 transition-colors"
              >
                <SkipForward size={14} />
              </button>
            </div>
            {prefersReducedMotion && (
              <span className="text-[11px] text-[#6E7685]">
                Auto-play paused for reduced motion
              </span>
            )}
          </div>
        </div>

        {/* Live Invariant Caption */}
        {current && (
          <div className="rounded-none bg-[#FEF7E0] border border-[#FDE68A] px-3.5 py-2.5">
            <p className="text-xs sm:text-sm text-[#111317] leading-relaxed font-medium">
              {current.caption}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ReferenceCodeBlock({ code, title }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [code]);

  return (
    <div className="rounded-none bg-[#0D0E12] border border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#14161C]">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-300">
          <Code2 size={13} className="text-[#FDE68A]" />
          {title}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-none border border-white/15 bg-white/5 hover:bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-200 transition-colors"
        >
          {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy Code"}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function getDifficultyTone(difficulty) {
  switch (difficulty.toLowerCase()) {
    case "easy":
      return "emerald";
    case "medium":
      return "amber";
    case "hard":
      return "rose";
    default:
      return "neutral";
  }
}

function AlgorithmModal({ algo, mode, onChangeMode, onClose }) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  if (!algo) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111317]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="algo-modal-title"
      onClick={onClose}
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-none bg-white border border-stone-200 popover-shadow p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={getDifficultyTone(algo.difficulty)}>{algo.difficulty}</Badge>
            <Badge tone="neutral">{algo.category}</Badge>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close algorithm overview"
            className="p-2 rounded-none text-[#6E7685] hover:text-[#111317] hover:bg-[#F7F5F0] transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        <h2
          id="algo-modal-title"
          className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#111317]"
        >
          {algo.name}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#525866] leading-relaxed">
          {algo.description}
        </p>

        {/* Mode toggle */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-none bg-[#F7F5F0] border border-[#E5E0D5] p-1 gap-1">
            <button
              type="button"
              onClick={() => onChangeMode("visualize")}
              className={`inline-flex items-center gap-1.5 rounded-none px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === "visualize"
                  ? "bg-white text-[#111317] shadow-xs border border-stone-200/80"
                  : "text-[#525866] hover:text-[#111317]"
              }`}
            >
              <Eye size={13} />
              Interactive Simulator
            </button>
            <button
              type="button"
              onClick={() => onChangeMode("learn")}
              className={`inline-flex items-center gap-1.5 rounded-none px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === "learn"
                  ? "bg-white text-[#111317] shadow-xs border border-stone-200/80"
                  : "text-[#525866] hover:text-[#111317]"
              }`}
            >
              <BookOpen size={13} />
              Overview &amp; Steps
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="inline-flex items-center gap-1 text-[#525866]">
              <Clock size={12} /> {algo.timeComplexity}
            </span>
            <span className="inline-flex items-center gap-1 text-[#525866]">
              <Cpu size={12} /> {algo.spaceComplexity}
            </span>
          </div>
        </div>

        {/* Tab content */}
        <div className="mt-5 space-y-4">
          {mode === "visualize" ? (
            <>
              <VisualizerStage key={algo.id} algo={algo} />
              <ReferenceCodeBlock
                code={algo.code}
                title={`${algo.visualizerType}.js — reference implementation`}
              />
            </>
          ) : (
            <>
              <div className="rounded-none bg-[#FEF7E0] border border-[#FDE68A] p-5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B45309]">
                  <Lightbulb size={13} />
                  Key Idea
                </span>
                <p className="mt-2 text-sm text-[#111317] leading-relaxed">
                  {algo.keyIdea}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6E7685]">
                  Execution Flow
                </p>
                {algo.steps.map((step, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-none bg-[#F7F5F0] border border-[#E5E0D5] p-3.5"
                  >
                    <span className="w-6 h-6 rounded-none bg-[#111317] text-white font-mono text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm text-[#111317] leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>

              <ReferenceCodeBlock
                code={algo.code}
                title={`${algo.visualizerType}.js — reference implementation`}
              />
            </>
          )}
        </div>

        {/* Tags */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {algo.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-none border border-[#E5E0D5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#525866]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-6 pt-5 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <Button
            as={Link}
            to={`/practice?tag=${encodeURIComponent(algo.practiceTag)}`}
            variant="secondary"
            size="sm"
          >
            Practice Related Problems
            <ArrowRight size={13} />
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Inline Hero Complexity Micro-Summary ─────────────────────────────────────

function ComplexitySummaryCard() {
  const tiers = [
    { label: "O(log n)", desc: "Binary Search, LCA", pct: 20, color: "#10B981" },
    { label: "O(n) / O(n+m)", desc: "Sliding Window, KMP", pct: 34, color: "#2563EB" },
    { label: "O(n log n)", desc: "Merge, Quick, Greedy", pct: 54, color: "#D97706" },
    { label: "O(n·W) / O(V³)", desc: "Knapsack, Floyd", pct: 76, color: "#F15A29" },
    { label: "O(n!)", desc: "N-Queens Pruning", pct: 95, color: "#E11D48" },
  ];

  return (
    <div className="w-full md:w-[300px] lg:w-[320px] shrink-0 rounded-none bg-white/95 backdrop-blur-sm border border-[#E5E0D5] p-5 plate-shadow">
      <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-stone-100">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6E7685]">
          Complexity Spectrum
        </span>
        <span className="font-mono text-[10px] font-semibold text-[#B45309] bg-[#FEF7E0] border border-[#FDE68A] rounded-none px-2 py-0.5">
          12 Interactive
        </span>
      </div>

      {/* Inline growth curve SVG */}
      <svg
        viewBox="0 0 260 66"
        className="w-full h-16 mb-3"
        aria-hidden="true"
      >
        <line x1="6" y1="60" x2="254" y2="60" stroke="#E5E0D5" strokeWidth="1" />
        <line x1="6" y1="6" x2="6" y2="60" stroke="#E5E0D5" strokeWidth="1" />
        <path d="M 6 58 Q 100 52 252 49" fill="none" stroke="#10B981" strokeWidth="1.8" />
        <path d="M 6 58 L 252 38" fill="none" stroke="#2563EB" strokeWidth="1.8" />
        <path d="M 6 58 Q 140 42 252 22" fill="none" stroke="#D97706" strokeWidth="1.8" />
        <path d="M 6 58 Q 170 46 218 8" fill="none" stroke="#E11D48" strokeWidth="1.8" strokeDasharray="3 3" />
      </svg>

      <div className="space-y-2">
        {tiers.map((t) => (
          <div key={t.label} className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-mono font-semibold text-[#111317]">{t.label}</span>
              <span className="text-[#6E7685] truncate ml-2">{t.desc}</span>
            </div>
            <div className="h-1.5 w-full rounded-none bg-[#F7F5F0] overflow-hidden">
              <div
                className="h-full rounded-none"
                style={{ width: `${t.pct}%`, backgroundColor: t.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AlgoVersePage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeAlgo, setActiveAlgo] = useState(null);
  const [modalMode, setModalMode] = useState("visualize");

  const categoryCounts = useMemo(() => {
    const counts = { all: ALGORITHMS.length };
    ALGORITHMS.forEach((a) => {
      a.categories.forEach((catId) => {
        counts[catId] = (counts[catId] || 0) + 1;
      });
    });
    return counts;
  }, []);

  const filteredAlgorithms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALGORITHMS.filter((algo) => {
      const matchCategory =
        selectedCategory === "all" || algo.categories.includes(selectedCategory);
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        algo.name.toLowerCase().includes(q) ||
        algo.category.toLowerCase().includes(q) ||
        algo.description.toLowerCase().includes(q) ||
        algo.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const activeCategoryObj = CATEGORIES.find((c) => c.id === selectedCategory);

  const openModal = (algo, mode) => {
    setActiveAlgo(algo);
    setModalMode(mode);
  };

  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
  };

  return (
    <div className="w-full min-h-screen bg-white text-[#111317]">
      {/* ── Topographic Amber Editorial Header Plate ────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-8">
        <TopoContourPlate
          theme="paper-amber"
          className="rounded-none border border-[#E5E0D5] p-7 sm:p-10 lg:p-12 plate-shadow"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <SectionEyebrow dotColor="#D97706" className="mb-4">
                Algorithm Simulator &amp; Reference
              </SectionEyebrow>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.06] text-[#111317]">
                AlgoVerse{" "}
                <span className="font-semibold text-[#B45309]">
                  visualizer
                </span>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#525866] leading-relaxed max-w-xl">
                Step through real algorithm executions frame by frame — array swaps,
                shortest-path relaxations, DP tables, and pruning trees paired with
                copyable reference code.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <div className="rounded-none bg-white/95 border border-stone-200/90 px-5 py-3">
                  <div className="font-mono text-2xl font-semibold text-[#111317] tabular-nums">
                    {ALGORITHMS.length}
                  </div>
                  <div className="text-[11px] font-medium text-[#6E7685] mt-0.5">
                    Interactive Sims
                  </div>
                </div>
                <div className="rounded-none bg-[#FEF7E0] border border-[#FDE68A] px-5 py-3">
                  <div className="font-mono text-2xl font-semibold text-[#B45309] tabular-nums">
                    {CATEGORIES.length - 1}
                  </div>
                  <div className="text-[11px] font-medium text-[#92400E] mt-0.5">
                    Categories
                  </div>
                </div>
                <div className="rounded-none bg-white/95 border border-stone-200/90 px-5 py-3">
                  <div className="font-mono text-2xl font-semibold text-[#111317] tabular-nums">
                    100%
                  </div>
                  <div className="text-[11px] font-medium text-[#6E7685] mt-0.5">
                    Practice-Linked
                  </div>
                </div>
              </div>
            </div>

            <div className="hidden md:block shrink-0">
              <ComplexitySummaryCard />
            </div>
          </div>
        </TopoContourPlate>
      </section>

      {/* ── Search & Category Filters ───────────────────────────────────── */}
      <section
        id="algoverse-catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="flex-1 flex items-center rounded-none border border-stone-200 bg-[#F7F5F0]/70 focus-within:bg-white focus-within:border-[#D97706] focus-within:ring-2 focus-within:ring-[#D97706]/15 transition-all">
            <Search size={17} className="ml-4 mr-2.5 text-[#6E7685] shrink-0" />
            <input
              type="text"
              aria-label="Search algorithms"
              placeholder="Search algorithms by name, category, or tag (e.g. shortest path, dp)…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 py-3 pr-3 bg-transparent text-sm text-[#111317] placeholder:text-[#6E7685] outline-none min-w-0"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear algorithm search"
                onClick={() => setSearchQuery("")}
                className="mr-2.5 p-1 rounded-none text-[#6E7685] hover:text-[#111317] hover:bg-stone-200/70 transition-colors"
              >
                <X size={15} />
              </button>
            )}
          </div>
          {(selectedCategory !== "all" || searchQuery) && (
            <Button variant="secondary" size="md" onClick={resetFilters}>
              <RotateCcw size={14} />
              Reset Filters
            </Button>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-semibold text-[#111317]">
              Browse by Category
            </h2>
            {selectedCategory !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="text-xs font-semibold text-[#B45309] hover:text-[#92400E] transition-colors"
              >
                All
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
            {CATEGORIES.map((category) => {
              const Icon = category.Icon;
              const isSelected = selectedCategory === category.id;
              const count = categoryCounts[category.id] || 0;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex flex-col items-start rounded-none border p-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2 ${
                    isSelected
                      ? "bg-[#111317] text-white border-[#111317] shadow-sm"
                      : "bg-white text-[#111317] border-stone-200 hover:bg-[#FEF7E0]/60 hover:border-[#FDE68A]"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-none flex items-center justify-center mb-2.5 ${
                      isSelected
                        ? "bg-white/15 text-[#FDE68A]"
                        : "bg-[#F7F5F0] text-[#525866]"
                    }`}
                  >
                    <Icon size={16} strokeWidth={2} />
                  </div>
                  <div className="text-xs font-semibold leading-tight">
                    {category.name}
                  </div>
                  <div
                    className={`text-[11px] font-mono tabular-nums mt-1 ${
                      isSelected ? "text-slate-300" : "text-[#6E7685]"
                    }`}
                  >
                    {count} {count === 1 ? "guide" : "guides"}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Algorithms Grid ─────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#111317]">
              {selectedCategory === "all"
                ? "All Curated Algorithms"
                : activeCategoryObj?.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#525866] mt-1">
              Showing {filteredAlgorithms.length} of {ALGORITHMS.length} guides
            </p>
          </div>
          {selectedCategory !== "all" && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedCategory("all")}
            >
              All
            </Button>
          )}
        </div>

        {filteredAlgorithms.length === 0 ? (
          <Plate variant="paper" padding="lg" className="text-center">
            <div className="flex flex-col items-center gap-3 py-6">
              <EmptyStateSpot className="w-36 h-28" />
              <h3 className="font-display text-lg font-semibold text-[#111317]">
                No algorithms match your filter
              </h3>
              <p className="text-sm text-[#525866] max-w-md">
                Try clearing your search query or switching back to All Algorithms to browse
                the full collection.
              </p>
              <Button variant="primary" size="sm" onClick={resetFilters} className="mt-2">
                Show All Algorithms
              </Button>
            </div>
          </Plate>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAlgorithms.map((algo) => (
              <SpotlightCard
                key={algo.id}
                as="article"
                variant="white"
                accent="amber"
                className="flex flex-col h-full p-5 sm:p-6"
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <Badge tone={getDifficultyTone(algo.difficulty)}>
                      {algo.difficulty}
                    </Badge>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6E7685]">
                      {algo.category}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold tracking-tight text-[#111317] mb-2">
                    {algo.name}
                  </h3>

                  <p className="text-sm text-[#525866] leading-relaxed mb-4">
                    {algo.description}
                  </p>

                  <div className="rounded-none bg-[#F7F5F0] border border-[#E5E0D5] px-3.5 py-2.5 space-y-1.5 mb-4">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="text-[#6E7685] font-medium">Time</span>
                      <span className="font-mono font-semibold text-[#111317]">
                        {algo.timeComplexity}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="text-[#6E7685] font-medium">Space</span>
                      <span className="font-mono font-semibold text-[#111317]">
                        {algo.spaceComplexity}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {algo.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium text-[#525866] bg-white border border-stone-200 rounded-none px-2.5 py-0.5"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-4 border-t border-stone-100 flex gap-2.5">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => openModal(algo, "visualize")}
                      className="flex-1"
                    >
                      <Eye size={13} />
                      Visualize
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openModal(algo, "learn")}
                      className="flex-1"
                    >
                      <BookOpen size={13} />
                      Learn
                    </Button>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </section>

      {/* ── CTA Band ────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <OpticalRayPlate
          theme="obsidian"
          origin={[0.85, 0.5]}
          rayCount={48}
          className="rounded-none border border-white/10 plate-shadow-lg"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 68% 72% at 50% 50%, rgba(13,14,18,0.88) 0%, rgba(13,14,18,0.56) 62%, rgba(13,14,18,0.10) 100%)",
            }}
          />
          <div className="relative z-10 text-white px-6 sm:px-10 py-10 sm:py-12 text-center">
            <SectionEyebrow dark dotColor="#D97706" className="mb-3">
              Apply What You Learn
            </SectionEyebrow>
            <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight">
              Put these algorithms to the test
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Jump straight into the live Codeforces problemset and filter by tag — graphs,
              DP, trees, number theory, and more.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button as={Link} to="/practice" variant="ink-light" size="md">
                Open Practice Arena
                <ArrowRight size={15} />
              </Button>
              <Button
                variant="ink-ghost"
                size="md"
                onClick={() => {
                  resetFilters();
                  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                  document
                    .getElementById("algoverse-catalog")
                    ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
                }}
              >
                Browse All Algorithms
              </Button>
            </div>
          </div>
        </OpticalRayPlate>
      </section>

      <AnimatePresence>
        {activeAlgo && (
          <AlgorithmModal
            algo={activeAlgo}
            mode={modalMode}
            onChangeMode={setModalMode}
            onClose={() => setActiveAlgo(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
