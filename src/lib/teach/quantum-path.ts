import type { Lesson, Path } from "./types";
import { order, quiz, read, type } from "./dsl";

/** Quantum computing, taught as linear algebra. Probabilities are recomputed with src/lib/lab/quantum.ts in tests/school.test.ts. */
const L: Lesson[] = [
  {
    id: "qc-1", title: "From bits to qubits", blurb: "A qubit is a unit vector. Measuring it gives probabilities.",
    steps: [
      read("A vector, not a coin", "A classical bit is 0 or 1. A **qubit's state** is a vector of two complex numbers called **amplitudes**:\n\n**|ψ⟩ = α|0⟩ + β|1⟩**, with |α|² + |β|² = 1\n\n|0⟩ and |1⟩ are the basis vectors (1, 0) and (0, 1); the angle brackets are Dirac's notation and just mean 'this is a vector'. When you **measure**, you get 0 with probability |α|² and 1 with probability |β|² (the **Born rule**), and the state **collapses** to the outcome you saw.\n\nA superposition is not 'secretly 0 or 1 and we do not know which'. Amplitudes can be negative or complex and can **cancel**. That cancellation, interference, is the entire source of quantum speed-ups."),
      quiz("A qubit is (1/√2)|0⟩ + (1/√2)|1⟩. What is the chance of measuring 1?", ["50%", "71%", "100%", "25%"], 0, "|1/√2|² = 1/2.", ["Square the amplitude."], true),
      quiz("A qubit is (√3/2)|0⟩ + (1/2)|1⟩. What is the chance of measuring 0?", ["75%", "87%", "50%", "25%"], 0, "(√3/2)² = 3/4. Check: 3/4 + 1/4 = 1.", undefined, true),
      quiz("Is (1/√2)|0⟩ − (1/√2)|1⟩ a valid state, and what are its measurement odds?", ["Valid; 50% each, just like the + version", "Invalid, amplitudes cannot be negative", "Valid; always 0", "Valid; always 1"], 0, "Probabilities come from squared magnitudes, so the minus sign is invisible to a measurement now, but it changes what happens after more gates. That is the point of the next lesson."),
      type("What is the name of the rule 'probability = |amplitude|²'? Two words, the first a physicist's name.", ["Born rule", "born rule", "the Born rule"], "Max Born proposed it in 1926.", ["Born."]),
    ],
  },
  {
    id: "qc-2", title: "Gates are matrices", blurb: "X, Z, H, and interference you can watch.",
    steps: [
      read("Gates", "A quantum gate is a **unitary matrix**: it preserves length, so probabilities still add to 1, and it can always be undone. Three to know:\n\n**X** = [[0, 1], [1, 0]] swaps |0⟩ and |1⟩ (a NOT).\n**Z** = [[1, 0], [0, −1]] flips the sign of the |1⟩ amplitude (a phase flip).\n**H** (Hadamard) = (1/√2)[[1, 1], [1, −1]] sends |0⟩ to (|0⟩ + |1⟩)/√2 and |1⟩ to (|0⟩ − |1⟩)/√2.\n\nApply H twice and you get back where you started: **HH = I**. Starting from |0⟩, the first H makes an equal superposition; the second makes the two paths to |1⟩ cancel (+1/2 and −1/2) and the two paths to |0⟩ add. That is **interference**."),
      read("Try it", "Use only qubit q0 for now. Press H q0 once: 50/50. Press it again: back to |00⟩ with certainty. Now try H, Z, H: you land on |01⟩, meaning q0 = 1. The Z was invisible on its own, but the second H turned the hidden sign into a definite answer.", { lab: "quantum" }),
      quiz("Start in |0⟩. Apply X then measure. What do you get?", ["1, always", "0, always", "50/50", "It depends on the phase"], 0, "X swaps |0⟩ and |1⟩, so the state is |1⟩."),
      quiz("Start in |0⟩. Apply H, Z, H. What is the state?", ["|1⟩", "|0⟩", "(|0⟩ + |1⟩)/√2", "(|0⟩ − |1⟩)/√2"], 0, "H gives (|0⟩ + |1⟩)/√2, Z makes it (|0⟩ − |1⟩)/√2, and H sends that to |1⟩. In matrix terms HZH = X.", ["Do it step by step, or use the lab."], true),
      quiz("Why must gates be unitary?", ["So total probability stays 1 and every gate can be reversed", "So they are faster", "Because qubits are binary", "So measurement is avoided"], 0, "Unitary means U†U = I: lengths are preserved and U† undoes U. Measurement is the one non-unitary, irreversible step."),
    ],
  },
  {
    id: "qc-3", title: "Entanglement", blurb: "Two qubits, four amplitudes, and a state that cannot be split.",
    steps: [
      read("Two qubits", "Two qubits have **four** amplitudes, one for each of |00⟩, |01⟩, |10⟩, |11⟩. n qubits have **2ⁿ**: 50 qubits already need about 10¹⁵ numbers, which is why simulating large quantum systems on classical computers is so hard. Independent qubits combine with the **tensor product**: (a|0⟩ + b|1⟩) ⊗ (c|0⟩ + d|1⟩) = ac|00⟩ + ad|01⟩ + bc|10⟩ + bd|11⟩.\n\nThe **CNOT** gate flips the target qubit when the control is 1. It is the gate that creates correlations."),
      read("A Bell state", "Start at |00⟩, apply H to q0, then CNOT from q0 to q1. You get **(|00⟩ + |11⟩)/√2**. Measure either qubit: 50/50. But the two results **always agree**. This state cannot be written as a tensor product of two single-qubit states (try: you would need ad = 0 and bc = 0 while ac and bd are not zero, which is impossible). That is **entanglement**. Build it in the lab and watch the readout change.", { lab: "quantum" }),
      quiz("In the Bell state (|00⟩ + |11⟩)/√2, you measure the first qubit and get 1. What will the second give?", ["1, with certainty", "0, with certainty", "50/50", "Nothing, it is destroyed"], 0, "Only |11⟩ has the first qubit at 1, so the state collapses to |11⟩."),
      quiz("Can entanglement send a message faster than light?", ["No: each side alone sees random 50/50 results; the correlation only shows when results are compared by ordinary means", "Yes, by measuring at the right time", "Yes, if the qubits are close", "Only with three qubits"], 0, "This is the no-signalling principle. Entanglement gives correlations, not a channel.", undefined, true),
      quiz("How many amplitudes describe 10 qubits?", ["1,024", "20", "100", "10"], 0, "2¹⁰ = 1,024.", undefined, true),
      order("Order the steps to make a Bell state from |00⟩.", ["start at |00⟩", "apply H to q0", "apply CNOT from q0 to q1"], "Superposition first, then copy the control's value into the target.", ["CNOT needs a superposed control to entangle."]),
    ],
  },
  {
    id: "qc-4", title: "Algorithms", blurb: "Deutsch's one-query trick and Grover's search.",
    steps: [
      read("Deutsch's problem", "A function f takes one bit and returns one bit. Is it **constant** (f(0) = f(1)) or **balanced** (they differ)? Classically you must evaluate f twice. Deutsch's algorithm answers with **one** query: put the input in superposition with H, let f flip the sign of the branches where f(x) = 1 (a **phase oracle**), then H again. If f is constant the signs match and interference gives 0; if balanced they differ and you get 1. Deutsch-Jozsa extends this to n bits: 1 query instead of 2ⁿ⁻¹ + 1 in the classical worst case."),
      read("Grover's search", "Search an unsorted list of N items for the one marked item. Classically you need about N/2 checks on average. **Grover's algorithm** needs about **(π/4)√N** queries. Each iteration does two reflections: the oracle flips the sign of the marked amplitude, and the **diffusion** step reflects every amplitude about the average. The marked amplitude grows a little with each round. Stop at the right count: too many iterations and it shrinks again.\n\nFor N = 4, one iteration finds the item with **certainty**. For N = 8, two iterations give about **94.5%**."),
      quiz("Grover on N = 1,000,000 items needs roughly how many queries?", ["About 785", "About 500,000", "About 20", "About 1,000,000"], 0, "(π/4)√1,000,000 = (π/4) × 1000 ≈ 785. A quadratic speed-up, not an exponential one.", ["√N first."], true),
      quiz("For N = 4 (two qubits), what is the chance of finding the marked item after one Grover iteration?", ["100%", "25%", "50%", "94.5%"], 0, "Start with each amplitude 1/2. Flip the marked one to −1/2; the mean is 1/4. Reflect about the mean: the marked one becomes 2(1/4) + 1/2 = 1, the others 2(1/4) − 1/2 = 0."),
      quiz("Why is Grover's speed-up not enough to break all cryptography?", ["It is only quadratic: doubling a key's length cancels it", "It only works on sorted lists", "It needs the answer in advance", "It only works on 2 qubits"], 0, "Searching 2¹²⁸ keys takes about 2⁶⁴ Grover queries, so 256-bit symmetric keys stay safe. Shor's algorithm, which breaks RSA, is a different, exponential speed-up that needs large error-corrected machines."),
    ],
  },
  {
    id: "qc-5", title: "Real machines and honest claims", blurb: "Noise, error correction, and where quantum ML stands.",
    steps: [
      read("Noise", "Real qubits lose their state through interaction with the environment (**decoherence**), and gates are imperfect. Today's devices are often called **NISQ** (noisy intermediate-scale quantum): tens to a few thousand physical qubits, without full error correction. **Quantum error correction** encodes one logical qubit in many physical ones; the overhead is large, and running Shor's algorithm on cryptographically sized numbers needs far more reliable qubits than exist now. You cannot copy an unknown qubit (the **no-cloning theorem**), so error correction measures parities, not the data itself."),
      read("Quantum machine learning, honestly", "Variational circuits (a parameterised circuit trained by a classical optimiser) are the main near-term approach. Results so far are mostly small demonstrations, and showing a real advantage over good classical methods on practical data is an open research question. Loading classical data into a quantum state can itself be costly. The skills transfer either way: linear algebra, probability, optimisation, and careful baselines."),
      quiz("Which statement is accurate?", ["Quantum computers give big known speed-ups only for specific problems, such as factoring and simulating quantum systems", "Quantum computers solve every problem exponentially faster", "Quantum computers already break RSA in practice", "Qubits can be copied for backup"], 0, "Speed-ups are problem-specific. NP-complete problems are not known to become easy, and no-cloning forbids copying unknown states.", undefined, true),
      quiz("What does a variational quantum algorithm do?", ["Trains the parameters of a quantum circuit with a classical optimiser", "Avoids measurement entirely", "Runs only on classical hardware", "Copies qubits to reduce noise"], 0, "A classical loop adjusts gate angles to minimise a cost measured from the circuit, similar in spirit to training a neural network."),
      type("Name the theorem that says an unknown quantum state cannot be copied. Hyphenated, two words.", ["no-cloning", "no cloning", "no-cloning theorem"], "No-cloning follows from linearity of quantum mechanics.", ["No-…"]),
    ],
  },
];

export const QUANTUM_PATH: Path = { id: "quantum", name: "Quantum computing", tagline: "Qubits as vectors, gates as matrices, Grover by hand. With a two-qubit lab.", lessons: L };
