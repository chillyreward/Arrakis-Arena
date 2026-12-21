import type { Lesson, Path } from "./types";
import { code, order, quiz, read, type } from "./dsl";

/** CMT 206 Operating Systems. Scheduling and page-fault numbers are recomputed in tests/school.test.ts. */
const L: Lesson[] = [
  {
    id: "os-1", title: "Processes and threads", blurb: "What the OS juggles, and the states a process moves through.",
    steps: [
      read("A process", "A **process** is a running program: its code, its own memory (address space), open files, and CPU state. The OS keeps a **process control block** for each. A process moves between **new → ready → running → waiting (blocked) → ready … → terminated**. Only one process per CPU core runs at a time; switching between them (a **context switch**) saves one's registers and loads another's, which costs time.\n\nA **thread** is a line of execution inside a process. Threads of one process share its memory, which makes communication cheap and races easy. On Unix, `fork()` copies a process and `exec()` replaces its program: that is how a shell starts commands."),
      quiz("A process asks to read a file from disk. Which state does it move to?", ["Waiting (blocked)", "Ready", "Running", "Terminated"], 0, "It cannot continue until the I/O completes, so the scheduler gives the CPU to someone else.", undefined, true),
      quiz("What do threads of the same process share?", ["The address space: code, heap and global data", "Their stacks", "Their registers", "Nothing"], 0, "Each thread has its own stack and registers; memory is shared."),
      quiz("In Python, why do PyTorch data loaders often use worker processes rather than threads?", ["The global interpreter lock stops threads running Python code in parallel", "Processes share memory more easily", "Threads cannot read files", "Processes start faster than threads"], 0, "CPython's GIL lets one thread execute Python bytecode at a time, so CPU-heavy loading needs separate processes. (Free-threaded CPython builds are changing this, but most environments still have the GIL.)"),
      order("Order a process's typical life.", ["new", "ready", "running", "waiting", "terminated"], "Created, queued, scheduled, blocked on I/O at some point, and finally exits. (It goes back to ready after waiting; this is one simple path.)", ["It must be ready before it runs."]),
    ],
  },
  {
    id: "os-2", title: "CPU scheduling", blurb: "FCFS, SJF and round robin, with the classic numbers.",
    steps: [
      read("The classic example", "Three processes arrive at time 0 in the order P1, P2, P3 with CPU bursts of **24, 3 and 3**. **Waiting time** is the time a process spends ready but not running.\n\n**FCFS** (first come, first served): P1 runs 0–24, P2 24–27, P3 27–30. Waiting: 0, 24, 27. Average **17**.\n**SJF** (shortest job first): P2 0–3, P3 3–6, P1 6–30. Waiting: 6, 0, 3. Average **3**. SJF is optimal for average waiting time, but you rarely know burst lengths in advance.\n**Round robin** with quantum 4: P1 0–4, P2 4–7, P3 7–10, P1 10–30. Waiting: P1 6, P2 4, P3 7. Average **17/3 ≈ 5.67**, with much better response time than FCFS."),
      quiz("Under FCFS in the example, what is P3's waiting time?", ["27", "24", "3", "0"], 0, "P3 waits for P1 (24) and P2 (3) to finish.", undefined, true),
      quiz("Same bursts, but the arrival order is P2, P3, P1 under FCFS. Average waiting time?", ["3", "17", "5.67", "10"], 0, "This order is exactly SJF's: waits 0, 3, 6, average 3. The long job arriving first is the convoy effect.", ["Draw the Gantt chart."], true),
      quiz("What goes wrong if the round-robin quantum is made very large?", ["It behaves like FCFS", "It behaves like SJF", "Context switches dominate", "Processes starve forever"], 0, "With a huge quantum every process finishes in its first turn. Too small a quantum has the opposite problem: switching overhead."),
      type("With quantum 4, what is the average waiting time to two decimals?", ["5.67", "5.66", "5.666", "17/3"], "(6 + 4 + 7) / 3 = 5.67.", ["Sum the three waits."]),
    ],
  },
  {
    id: "os-3", title: "Concurrency and deadlock", blurb: "Races, locks, semaphores, and the four conditions.",
    steps: [
      read("A race", "`count++` looks like one step but is three: load, add, store. Two threads can both load 0, both add 1, both store 1: two increments, result 1. That is a **race condition**. A **critical section** is code that must not run in two threads at once; a **mutex** (lock) enforces it. A **semaphore** is a counter with atomic wait (decrement, block at zero) and signal (increment): a mutex is a semaphore of 1, and a semaphore of N lets N threads through (N free buffer slots in producer-consumer).", { code: [code("c", `
pthread_mutex_lock(&m);
count++;                 /* only one thread at a time here */
pthread_mutex_unlock(&m);`, "Guarding the increment")] }),
      quiz("Two threads each run count++ once, starting from 0, with no lock. What results are possible?", ["1 or 2", "Only 2", "Only 1", "0, 1 or 2"], 0, "If the steps interleave badly, one update is lost and you get 1; otherwise 2.", undefined, true),
      read("Deadlock", "Deadlock needs **all four** (the Coffman conditions): **mutual exclusion** (resources cannot be shared), **hold and wait** (holding one while waiting for another), **no preemption** (cannot be taken away), and **circular wait** (a cycle of processes each waiting for the next). Break any one and deadlock is impossible. The cheapest in practice: always take locks in **one global order**, which removes circular wait. The **Banker's algorithm** avoids deadlock by only granting a request if the system stays in a safe state."),
      quiz("Thread A takes lock 1 then lock 2; thread B takes lock 2 then lock 1. What fixes it most simply?", ["Both take the locks in the same order", "Add a third lock", "Make the locks recursive", "Run more threads"], 0, "A consistent order makes a cycle impossible.", undefined, true),
      quiz("Which is NOT one of the four deadlock conditions?", ["Starvation", "Mutual exclusion", "Hold and wait", "Circular wait"], 0, "Starvation is a different problem: a process waits forever because others keep winning, without any cycle."),
    ],
  },
  {
    id: "os-4", title: "Memory and paging", blurb: "Virtual addresses, page tables, and counting page faults.",
    steps: [
      read("Paging", "Each process sees its own **virtual address space**. Memory is cut into fixed-size **pages** (often 4 KB) and physical memory into **frames** of the same size. A **page table** maps pages to frames. A virtual address splits into a **page number** and an **offset**: with 4 KB pages the low 12 bits are the offset. The **TLB** caches recent translations so most accesses skip the table walk.\n\nWith **demand paging**, a page is loaded only when touched. Touching one that is not in memory is a **page fault**; if memory is full, a **replacement policy** chooses a victim. When processes need more pages than fit, the system spends its time swapping: **thrashing**."),
      quiz("With 4 KB pages, what are the page number and offset of virtual address 0x3A7F?", ["Page 3, offset 0xA7F", "Page 0x3A, offset 0x7F", "Page 0, offset 0x3A7F", "Page 0xA7F, offset 3"], 0, "4 KB = 2¹² = 0x1000, so the offset is the low three hex digits (0xA7F) and the page is what remains (0x3).", ["4 KB is 0x1000."], true),
      read("Replacement", "The textbook reference string is 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1 with **3 frames**. **FIFO** evicts the oldest page: **15** faults. **LRU** evicts the least recently used: **12**. **OPT** (Belady's optimal) evicts the page used furthest in the future: **9**, the minimum possible, but it needs to know the future, so it is a benchmark. FIFO can even get **worse with more frames** (Belady's anomaly); LRU cannot."),
      quiz("For that string with 3 frames, how many faults does LRU make?", ["12", "15", "9", "20"], 0, "FIFO 15, LRU 12, OPT 9.", undefined, true),
      quiz("Why is OPT not used in real systems?", ["It needs to know future references", "It makes the most faults", "It only works with 3 frames", "It suffers from Belady's anomaly"], 0, "It is the yardstick other policies are measured against."),
      quiz("Your training script slows to a crawl and the disk light never stops. What is likely?", ["Thrashing: the working set no longer fits in RAM", "A deadlock", "Too many threads for the GIL", "The TLB is too big"], 0, "Reduce the batch size or the dataset held in memory, or add RAM."),
    ],
  },
  {
    id: "os-5", title: "Files and storage", blurb: "Inodes, caching, and why a write is not yet on disk.",
    steps: [
      read("Files", "A Unix file system stores each file's metadata (size, owner, permissions, where its blocks are) in an **inode**; a directory maps names to inode numbers, so a file can have several names (**hard links**). Reads and writes go through the OS **page cache** in RAM: a `write()` usually returns before the data reaches the disk. `fsync()` forces it out. Databases call fsync at commit to provide durability. Many small files are slow (one open and one metadata lookup each); large sequential reads are fast, which is why training datasets are packed into big shards."),
      quiz("Your program calls write() and the machine loses power a moment later. Is the data safe?", ["Not necessarily: it may still be in the page cache; fsync() is needed to be sure", "Yes, write() always reaches the disk", "Yes, if the file is small", "Only on SSDs"], 0, "Durability needs an explicit flush.", undefined, true),
      quiz("Why pack a dataset of a million small images into a few large files?", ["Each small file costs an open and a metadata lookup; large sequential reads are much faster", "Large files compress better", "File systems cannot hold a million files", "Images must be in one file to train"], 0, "Per-file overhead dominates for small files, especially on network storage."),
      type("What is the Unix structure that holds a file's metadata and block locations? One word.", ["inode", "i-node", "Inode"], "Index node.", ["i…"]),
    ],
  },
];

export const OS_PATH: Path = { id: "os", name: "Operating systems", tagline: "CMT 206: processes, scheduling, concurrency, memory, files. The classic numbers worked through.", lessons: L };
