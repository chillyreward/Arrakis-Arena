import type { Lesson, Path } from "./types";
import { code, order, quiz, read, type } from "./dsl";

/** CMT 304 Data Structures. Traces and counts are recomputed in tests/school.test.ts. */
const L: Lesson[] = [
  {
    id: "dsa-1", title: "Counting cost", blurb: "Big-O: how running time grows, and why constants stop mattering.",
    steps: [
      read("Growth, not seconds", "Seconds depend on the machine. What does not is how the work **grows** with the input size n. We write **f(n) = O(g(n))** if f grows no faster than g, up to a constant factor, for large n. So 3n² + 50n + 7 is O(n²): for big n the n² term dominates and constants do not change the shape.\n\n**Ω** is the matching lower bound and **Θ** means both. Common classes, from fast to slow: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ)."),
      read("Reading code", "One loop over n items: O(n). A loop inside a loop, both over n: O(n²). Halving the problem each step (binary search): O(log n). Doing O(log n) work for each of n items (heap sort, balanced-tree inserts): O(n log n). Two loops one after the other add: O(n) + O(n) = O(n).", { code: [code("python", `
for i in range(n):          # n times
    for j in range(i):      # 0 + 1 + ... + (n-1) = n(n-1)/2 times in total
        work()              # so O(n^2)`, "Nested loops where the inner bound changes still sum to n²/2")] }),
      quiz("At n = 1,000, roughly how many steps is n log₂ n?", ["About 10,000", "About 1,000", "About 1,000,000", "About 100"], 0, "log₂ 1000 ≈ 9.97, so n log₂ n ≈ 9,966. Compare n² = 1,000,000: a hundred times more.", ["log₂ 1000 is close to 10."], true),
      quiz("What is the Big-O of 5n + 3n log n + 100?", ["O(n log n)", "O(n)", "O(log n)", "O(n² log n)"], 0, "The fastest-growing term is 3n log n; drop the constants and the smaller terms.", undefined, true),
      quiz("Binary search on a sorted list of 1,000,000 items needs at most about how many comparisons?", ["20", "1,000", "500,000", "1,000,000"], 0, "Each comparison halves the range: 2²⁰ ≈ 1,048,576, so about 20.", ["How many halvings until one item is left?"]),
      type("A loop runs i from 1 while i < n, doubling i each time. Big-O? Type it like O(...)", ["O(log n)", "o(log n)", "O(logn)", "O(log(n))"], "i takes the values 1, 2, 4, 8 …, so the loop runs about log₂ n times.", ["Doubling is the reverse of halving."]),
    ],
  },
  {
    id: "dsa-2", title: "Arrays and linked lists", blurb: "Contiguous memory versus pointers, and why append is amortised O(1).",
    steps: [
      read("Arrays", "An array stores items **side by side** in memory, so item i is at address start + i × size: reading any item is **O(1)**. Inserting in the middle means shifting everything after it: **O(n)**. A **dynamic array** (Python's list, Java's ArrayList, JavaScript's Array) keeps spare capacity; when it fills up it allocates a bigger block, usually double, and copies.\n\nCopying is O(n), but it happens rarely. Growing to n items by doubling copies 1 + 2 + 4 + … + n/2 < n items in total, so the **amortised** cost per append is O(1)."),
      read("Linked lists", "A linked list stores each item in its own **node** with a pointer to the next (and in a doubly linked list, the previous). Inserting or deleting at a node you already hold is **O(1)**: change two pointers. But reaching item i means walking i links: **O(n)**, and nodes scattered in memory are slow for the CPU cache. In practice dynamic arrays win most of the time; linked lists shine as building blocks (LRU caches, adjacency lists, free lists)."),
      quiz("Appending 1,000 items to an empty dynamic array that doubles its capacity, starting at capacity 1. How many element copies happen during resizes in total?", ["1,023", "1,000", "500,500", "2,048"], 0, "Resizes happen at sizes 1, 2, 4, …, 512, copying 1 + 2 + … + 512 = 1,023 elements. Less than 2n, as promised.", ["Sum the powers of two below 1,000."], true),
      quiz("Which operation is O(1) for an array but O(n) for a singly linked list?", ["Reading the item at index i", "Inserting at the front", "Deleting the first item", "Checking if it is empty"], 0, "Index access is direct for arrays; a list must walk i links. Inserting at the front is the opposite: O(1) for the list, O(n) for the array."),
      quiz("Why do arrays usually beat linked lists in real programs, even for some inserts?", ["Contiguous memory is far friendlier to the CPU cache", "Arrays use less code", "Linked lists cannot store numbers", "Pointers are illegal in Python"], 0, "Walking memory in order lets the processor prefetch. Jumping between scattered nodes stalls it."),
      type("What is the word for 'averaged over a sequence of operations', as in 'append is O(1) ___'?", ["amortised", "amortized"], "Amortised cost spreads rare expensive steps over the many cheap ones.", ["It is also used for paying off a loan."]),
    ],
  },
  {
    id: "dsa-3", title: "Stacks, queues and hashing", blurb: "Last in first out, first in first out, and O(1) lookup by key.",
    steps: [
      read("Stacks and queues", "A **stack** is last in, first out (push, pop): undo history, the call stack, matching brackets, depth-first search. A **queue** is first in, first out (enqueue, dequeue): print jobs, breadth-first search, task scheduling. Both can be built on an array or a linked list with every operation O(1); a queue on an array uses a **circular buffer** so dequeuing does not shift items."),
      quiz("Push 1, push 2, push 3, pop, push 4, pop, pop. What is popped last?", ["2", "1", "3", "4"], 0, "After 1,2,3 the pop gives 3; push 4; pop gives 4; pop gives 2.", ["Track the stack after each step."], true),
      read("Hash tables", "A **hash table** maps keys to values in average O(1). A **hash function** turns the key into an index; two keys landing on the same index is a **collision**. Two fixes: **chaining** (each slot holds a small list) and **open addressing** (look for the next free slot). With **linear probing** you try index h, h+1, h+2 … wrapping round. The **load factor** (items / slots) must stay low, so tables resize and rehash as they fill. Python dicts, JavaScript Maps and Java HashMaps are all hash tables."),
      quiz("A table has 7 slots, h(k) = k mod 7, linear probing. Insert 10, then 17, then 24. Where does 24 land?", ["Slot 5", "Slot 3", "Slot 4", "Slot 6"], 0, "10 mod 7 = 3, so 10 goes to slot 3. 17 mod 7 = 3, taken, so 17 goes to 4. 24 mod 7 = 3, taken; 4 taken; 5 is free.", ["All three keys hash to 3."], true),
      quiz("What happens to a hash table's speed as its load factor approaches 1?", ["Collisions pile up and operations slow towards O(n)", "It gets faster", "Nothing changes", "It stops accepting keys"], 0, "Nearly full tables mean long probe sequences or long chains. That is why tables grow, typically when the load factor passes about 0.7."),
      order("Order the steps of a lookup in an open-addressing hash table.", ["hash the key", "go to that slot", "compare the stored key", "probe the next slot if it differs"], "Hash, jump, compare, and keep probing until you find the key or an empty slot.", ["You cannot compare before you arrive."]),
    ],
  },
  {
    id: "dsa-4", title: "Trees and heaps", blurb: "Binary search trees, balance, and a heap stored in an array.",
    steps: [
      read("Binary search trees", "In a **binary search tree**, every key in a node's left subtree is smaller and every key in its right subtree is larger. Search, insert and delete follow one path down: **O(h)** for height h. If the tree stays balanced, h ≈ log₂ n. Insert sorted keys into a plain BST and it becomes a linked list with h = n. **Self-balancing** trees (AVL, red-black) rotate nodes to keep h = O(log n); databases use **B-trees**, which keep many keys per node to match disk pages.\n\nAn **in-order traversal** (left, node, right) visits a BST's keys in sorted order."),
      quiz("Insert 50, 30, 70, 20, 40 into an empty BST. What does an in-order traversal print?", ["20 30 40 50 70", "50 30 70 20 40", "20 40 30 70 50", "50 30 20 40 70"], 0, "In-order always gives sorted order for a BST. (Pre-order would give 50 30 20 40 70.)", undefined, true),
      quiz("Insert 1, 2, 3, 4, 5 in that order into a plain BST. What is its height (counting edges on the longest path)?", ["4", "2", "3", "5"], 0, "Each key goes right of the last, making a chain of 5 nodes and 4 edges. This is why balancing exists."),
      read("Heaps", "A **binary heap** is a complete binary tree where each parent is ≤ its children (a min-heap). The smallest item is always at the root. It is stored in an **array**: the node at index i has children at **2i + 1** and **2i + 2** and its parent at **⌊(i − 1) / 2⌋**. Insert adds at the end and sifts up; remove-min moves the last item to the root and sifts down: both **O(log n)**. Building a heap from n items in place takes only **O(n)**. Heaps are priority queues: Dijkstra, event simulation, beam search, top-k."),
      quiz("In an array-stored heap, what are the children of index 3?", ["7 and 8", "6 and 7", "4 and 5", "1 and 2"], 0, "2 × 3 + 1 = 7 and 2 × 3 + 2 = 8.", ["Use 2i + 1 and 2i + 2."], true),
      quiz("And the parent of index 8?", ["3", "4", "2", "7"], 0, "⌊(8 − 1) / 2⌋ = ⌊3.5⌋ = 3."),
    ],
  },
  {
    id: "dsa-5", title: "Graphs", blurb: "Representations, BFS, DFS and Dijkstra.",
    steps: [
      read("Graphs", "A **graph** is vertices joined by edges, directed or not, weighted or not. Roads, social networks, web links, dependencies, the computation graph inside PyTorch. Store it as an **adjacency list** (each vertex lists its neighbours, O(V + E) space, best for sparse graphs) or an **adjacency matrix** (V × V, O(1) edge checks, O(V²) space).\n\n**BFS** explores in layers with a queue and finds shortest paths in **unweighted** graphs. **DFS** goes deep with a stack (or recursion): cycle detection, topological sort, connected components. Both are O(V + E)."),
      read("Dijkstra", "For weighted graphs with **non-negative** weights, **Dijkstra's algorithm** keeps a priority queue of tentative distances. Repeatedly take the closest unfinished vertex, mark it final, and relax its edges (if going through it is shorter, update the neighbour). With a binary heap it runs in O((V + E) log V). With negative edges it can be wrong; use Bellman-Ford. **A*** is Dijkstra plus a heuristic that pulls the search towards the goal; the Robotics Path has an A* lab."),
      quiz("A complete undirected graph on 10 vertices has how many edges?", ["45", "90", "100", "10"], 0, "Each pair once: 10 × 9 / 2 = 45.", ["Count pairs, not ordered pairs."], true),
      quiz("Which search finds the fewest-edges path in an unweighted graph?", ["Breadth-first search", "Depth-first search", "Binary search", "Heap sort"], 0, "BFS reaches every vertex at distance 1 before any at distance 2, so the first time it reaches a vertex is by a shortest path."),
      quiz("Edges: A–B 4, A–C 1, C–B 2, B–D 1, C–D 6 (undirected). What is the shortest distance from A to D?", ["4", "5", "7", "6"], 0, "A→C 1, C→B 2 (so B = 3, better than the direct 4), B→D 1: total 4. The route through C→D costs 7.", ["Dijkstra will improve B before finishing D."], true),
      quiz("Why can Dijkstra give a wrong answer with a negative edge?", ["It finalises a vertex assuming no later path can be shorter, which a negative edge can break", "It cannot store negative numbers", "It loops forever", "Priority queues reject negatives"], 0, "Finalising the closest vertex is only safe when edges never reduce a path's length."),
    ],
  },
  {
    id: "dsa-6", title: "Sorting", blurb: "Four algorithms counted, stability, and the n log n floor.",
    steps: [
      read("Watch them grow", "**Insertion sort** grows a sorted prefix: O(n²) in general but only n − 1 comparisons on already-sorted input. **Merge sort** splits, sorts halves, merges: O(n log n) always, stable, needs O(n) extra space. **Quicksort** partitions around a pivot: O(n log n) on average and very fast in practice, but O(n²) when the pivot is always the smallest or largest (sorted input with a first or last pivot). **Heap sort** builds a heap and pops: O(n log n), in place, not stable.", { lab: "sorting" }),
      quiz("How many comparisons does insertion sort make on an already-sorted list of 100 items?", ["99", "4,950", "100", "664"], 0, "Each new item is compared once with its left neighbour and stays put: n − 1 = 99.", undefined, true),
      quiz("Textbook quicksort (last element as pivot) on sorted input of 100 items makes how many comparisons?", ["4,950", "99", "664", "10,000"], 0, "Each partition peels off one element: 99 + 98 + … + 1 = 4,950 = n(n − 1)/2. Real libraries pick pivots randomly or by median-of-three to avoid this."),
      read("Why n log n is a floor", "Any sort that only compares items must tell apart all **n!** orderings of the input. Each comparison has two outcomes, so k comparisons can distinguish at most 2ᵏ cases: you need 2ᵏ ≥ n!, so k ≥ log₂(n!) ≈ n log₂ n. **No comparison sort beats O(n log n)** in the worst case. Counting sort and radix sort escape the bound by not comparing: they use the values themselves, so they need small integer keys."),
      quiz("What does it mean for a sort to be stable?", ["Equal keys keep their original relative order", "It never crashes", "It always runs in O(n log n)", "It uses no extra memory"], 0, "Stability matters when you sort by one field after another: sort by name, then stably by grade, and names stay sorted within each grade."),
      type("What is the lower bound on comparisons for comparison sorting, in Big-O? Type O(...)", ["O(n log n)", "O(nlogn)", "O(n log(n))", "o(n log n)"], "log₂(n!) grows like n log n.", ["It is the cost of merge sort."]),
    ],
  },
];

export const DSA_PATH: Path = { id: "dsa", name: "Data structures", tagline: "CMT 304. Big-O, arrays to graphs, sorting counted.", lessons: L };
