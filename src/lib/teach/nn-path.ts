import type { Lesson, Path } from "./types";
import { code, order, quiz, read, type } from "./dsl";

/** CMT 442 Neural Networks. Every number here is recomputed in tests/school.test.ts. */
const L: Lesson[] = [
  {
    id: "nn-1", title: "The neuron", blurb: "A weighted sum, a threshold, and a line through the data.",
    steps: [
      read("One unit", "An artificial neuron takes inputs x₁ … xₙ, multiplies each by a **weight** wᵢ, adds a **bias** b, and passes the total through an **activation function** f:\n\n**y = f(w₁x₁ + … + wₙxₙ + b) = f(w·x + b)**\n\nThe weights say how much each input matters; the bias shifts the threshold. With f a step (output 1 if the sum is positive, else 0) this is Rosenblatt's **perceptron** (1958)."),
      read("What one neuron can draw", "The perceptron outputs 1 on one side of the line (or plane) w·x + b = 0 and 0 on the other. So it can only separate classes that a **straight line** can separate. AND and OR are linearly separable. **XOR is not**: the points (0,1) and (1,0) are class 1, (0,0) and (1,1) class 0, and no single line splits them. Try it in the lab.", { lab: "perceptron" }),
      quiz("With weights w₁ = w₂ = 1, bias b = −1.5 and a step activation, what does the perceptron compute on inputs in {0, 1}?", ["AND", "OR", "XOR", "NOT"], 0, "The sum x₁ + x₂ − 1.5 is positive only when both inputs are 1, so this is AND.", ["Try all four inputs."], true),
      quiz("Change the bias to −0.5 and keep the weights at 1. What does it compute now?", ["OR", "AND", "XOR", "NAND"], 0, "x₁ + x₂ − 0.5 > 0 whenever at least one input is 1: OR."),
      quiz("Why can't a single perceptron learn XOR?", ["Its decision boundary is a straight line, and XOR's classes are not linearly separable", "XOR needs more training data", "The learning rate is too small", "Step functions cannot output 0"], 0, "No amount of training fixes it: there is no line to find. Minsky and Papert made this point in 1969; the fix is a hidden layer."),
      type("A neuron computes f(w·x + b). What do we call b? One word.", ["bias"], "b is the bias. It moves the boundary without changing its direction.", ["It is not a weight on any input."]),
    ],
  },
  {
    id: "nn-2", title: "Layers", blurb: "A hidden layer solves XOR. A forward pass, number by number.",
    steps: [
      read("Stack them", "Put neurons side by side to make a **layer**, and feed one layer's outputs into the next. The layers between input and output are **hidden layers**. Each hidden neuron draws one line; the output neuron combines the regions those lines make. With two hidden neurons XOR becomes easy:\n\nh₁ = step(x₁ + x₂ − 0.5)   (OR)\nh₂ = step(x₁ + x₂ − 1.5)   (AND)\ny = step(h₁ − h₂ − 0.5)    (OR but not AND)\n\nIn matrix form a layer is **h = f(Wx + b)**: W has one row per neuron. A whole network is just these stacked: y = f₃(W₃ f₂(W₂ f₁(W₁x + b₁) + b₂) + b₃)."),
      quiz("In that XOR network, what is y for input (1, 1)?", ["0", "1", "0.5", "2"], 0, "h₁ = step(1.5) = 1, h₂ = step(0.5) = 1, y = step(1 − 1 − 0.5) = step(−0.5) = 0.", ["Compute h₁ and h₂ first."], true),
      quiz("And for input (0, 1)?", ["1", "0", "−0.5", "2"], 0, "h₁ = step(0.5) = 1, h₂ = step(−0.5) = 0, y = step(1 − 0 − 0.5) = step(0.5) = 1."),
      quiz("Why do networks need a non-linear activation f between layers?", ["Without it, stacked linear layers collapse into one linear layer", "To make the numbers smaller", "Because computers cannot multiply matrices", "To speed up training"], 0, "W₂(W₁x) = (W₂W₁)x: a product of linear maps is linear. The non-linearity is what lets depth add power.", undefined, true),
      quiz("A layer maps 784 inputs to 128 neurons. How many parameters (weights plus biases) does it have?", ["100,480", "100,352", "912", "784"], 0, "784 × 128 = 100,352 weights, plus 128 biases = 100,480.", ["Weights: inputs × neurons. Then one bias per neuron."]),
      read("What the theorem says", "The **universal approximation theorem** says one hidden layer with enough neurons can approximate any continuous function on a bounded region as closely as you like. It does **not** say how many neurons you need, or that gradient descent will find the weights, or that the result will generalise. Depth is used in practice because deep networks represent many useful functions with far fewer neurons than shallow ones."),
    ],
  },
  {
    id: "nn-3", title: "Backpropagation by hand", blurb: "The chain rule, applied backwards, with every number written down.",
    steps: [
      read("The setup", "Take the smallest network with a hidden unit:\n\nz = w₁x,  h = σ(z),  y = w₂h,  loss L = ½(y − t)²\n\nwhere σ(z) = 1 / (1 + e^(−z)) is the sigmoid, whose derivative is σ(z)(1 − σ(z)). Start with x = 1, t = 1 (the target), w₁ = 0, w₂ = 1.\n\n**Forward:** z = 0, h = σ(0) = 0.5, y = 0.5, L = ½(0.5 − 1)² = 0.125."),
      read("Backward", "Go from the loss towards the inputs, multiplying local derivatives (the **chain rule**):\n\n∂L/∂y = y − t = −0.5\n∂L/∂w₂ = ∂L/∂y · h = −0.5 × 0.5 = −0.25\n∂L/∂h = ∂L/∂y · w₂ = −0.5\n∂L/∂z = ∂L/∂h · σ(z)(1 − σ(z)) = −0.5 × 0.25 = −0.125\n∂L/∂w₁ = ∂L/∂z · x = −0.125\n\nBoth gradients are negative, so gradient descent **increases** both weights, which pushes y up towards t. Backpropagation is exactly this, organised so each intermediate derivative is computed once and reused.", { code: [code("python", `
import math
x, t, w1, w2 = 1.0, 1.0, 0.0, 1.0
z = w1 * x; h = 1 / (1 + math.exp(-z)); y = w2 * h
L = 0.5 * (y - t) ** 2                    # 0.125
dy = y - t                                # -0.5
dw2 = dy * h                              # -0.25
dz = dy * w2 * h * (1 - h)                # -0.125
dw1 = dz * x                              # -0.125`, "The same numbers in code")] }),
      quiz("With a learning rate of 1, what is w₂ after one gradient descent step?", ["1.25", "0.75", "1.5", "1"], 0, "w₂ ← w₂ − η ∂L/∂w₂ = 1 − 1 × (−0.25) = 1.25.", ["Subtract the gradient."], true),
      quiz("What is the largest value the sigmoid's derivative σ(z)(1 − σ(z)) can take?", ["0.25", "1", "0.5", "It has no maximum"], 0, "It peaks at z = 0 where σ = 0.5, giving 0.5 × 0.5 = 0.25. This small maximum matters in the next lesson."),
      quiz("How do you check a backprop implementation is right?", ["Compare each gradient with a finite difference (L(w + ε) − L(w − ε)) / 2ε", "Train it and see if accuracy rises", "Print the weights", "Use a bigger learning rate"], 0, "A numerical gradient check catches sign and indexing bugs that training curves can hide.", undefined, true),
      order("Order one training step.", ["forward pass", "compute the loss", "backward pass", "update the weights"], "Forward to get predictions, loss to score them, backward for gradients, then the update.", ["You need the loss before its gradient."]),
    ],
  },
  {
    id: "nn-4", title: "Activations and vanishing gradients", blurb: "Why deep sigmoid networks stalled, and what ReLU and softmax do.",
    steps: [
      read("Gradients shrink through sigmoids", "Backprop multiplies one σ′ per layer. Since σ′ ≤ 0.25, ten sigmoid layers multiply the gradient by at most 0.25¹⁰ ≈ 0.00000095. The early layers barely learn. This **vanishing gradient** problem is a major reason deep networks were hard to train before about 2010.\n\n**ReLU**, f(z) = max(0, z), has derivative 1 for positive inputs, so it passes gradients through unchanged. Its cost: a unit stuck at negative inputs has gradient 0 and can **die**. Variants (Leaky ReLU, GELU) keep a small slope. Good initialisation (He initialisation for ReLU, Xavier for tanh) and normalisation layers help too, and residual connections (ResNet) give gradients a shortcut around layers."),
      quiz("Roughly how small can the gradient become after passing back through 10 sigmoid layers (ignoring the weights)?", ["About one millionth", "About one tenth", "It stays the same", "About a quarter"], 0, "0.25¹⁰ ≈ 9.5 × 10⁻⁷, about one millionth.", ["Raise 0.25 to the 10th power."], true),
      quiz("What is the derivative of ReLU for an input of 3?", ["1", "0", "3", "0.25"], 0, "For z > 0, ReLU(z) = z, so the slope is 1."),
      read("Softmax and cross-entropy", "For classification with K classes, the last layer outputs **logits** z₁ … z_K, and **softmax** turns them into probabilities: pᵢ = e^(zᵢ) / Σⱼ e^(zⱼ). The loss is the **cross-entropy** L = −log p_correct.\n\nThe pair has a beautiful gradient: **∂L/∂zᵢ = pᵢ − yᵢ**, where y is the one-hot true label. The network is pushed up on the right class by (1 − p) and down on each wrong class by its probability. In code you compute both together from logits (for example PyTorch's cross_entropy), because computing softmax then log separately can overflow or lose precision."),
      quiz("Logits are (0, 0) for two classes and the true class is the first. What is the gradient of cross-entropy with respect to the first logit?", ["−0.5", "0.5", "0", "−1"], 0, "Softmax gives p = (0.5, 0.5). The gradient is p₁ − y₁ = 0.5 − 1 = −0.5, so gradient descent raises z₁.", ["Use p − y."], true),
      quiz("Why add the largest logit's negative to every logit before softmax in code?", ["It does not change the result and prevents overflow in e^z", "It makes training faster", "It changes the probabilities to be fairer", "It is required by the chain rule"], 0, "Softmax is unchanged by adding a constant to all logits, and subtracting the maximum keeps every exponent ≤ 0, so nothing overflows."),
    ],
  },
  {
    id: "nn-5", title: "Convolutional networks", blurb: "Sharing weights across an image, and computing every shape.",
    steps: [
      read("Why convolution", "A dense layer on a 224 × 224 colour image would need 150,528 weights **per neuron**. Images have structure: nearby pixels matter together, and a pattern (an edge, an eye) means the same thing wherever it appears. A **convolution** slides a small filter (say 3 × 3) across the image and computes a weighted sum at every position. The same filter weights are used everywhere (**weight sharing**), so the layer has few parameters and detects a pattern anywhere (**translation equivariance**). Pooling or strided convolutions then shrink the map so deeper layers see larger regions."),
      read("Shapes", "For input width W, filter size K, padding P and stride S, the output width is\n\n**⌊(W − K + 2P) / S⌋ + 1**\n\nA layer with K × K filters, C_in input channels and C_out filters has **K·K·C_in·C_out weights + C_out biases**. Getting these numbers right by hand is a standard exam question, and the standard way to debug a model that will not run."),
      quiz("Input 32 × 32, a 5 × 5 filter, no padding, stride 1. Output width?", ["28", "32", "27", "30"], 0, "(32 − 5 + 0) / 1 + 1 = 28.", ["Use the formula."], true),
      quiz("Input 224, a 7 × 7 filter, stride 2, padding 3 (ResNet's first layer). Output width?", ["112", "109", "224", "111"], 0, "⌊(224 − 7 + 6) / 2⌋ + 1 = ⌊223 / 2⌋ + 1 = 111 + 1 = 112.", ["Floor before adding 1."], true),
      quiz("How many parameters in a 3 × 3 convolution from 64 channels to 128 channels, with biases?", ["73,856", "73,728", "1,152", "8,192"], 0, "3 × 3 × 64 × 128 = 73,728 weights, plus 128 biases = 73,856.", undefined, true),
      quiz("Which padding keeps the width the same for a 3 × 3 filter with stride 1?", ["1", "0", "2", "3"], 0, "(W − 3 + 2) / 1 + 1 = W. In general P = (K − 1) / 2 for odd K."),
    ],
  },
  {
    id: "nn-6", title: "Sequences and attention", blurb: "RNNs, LSTMs, and the attention that replaced them.",
    steps: [
      read("Recurrent networks", "A **recurrent** network reads a sequence one step at a time, keeping a hidden state: hₜ = tanh(W hₜ₋₁ + U xₜ + b). The same W and U are used at every step. Training unrolls it through time, so gradients pass through many multiplications by W and vanish or explode, which makes long-range memory hard.\n\nThe **LSTM** (Hochreiter and Schmidhuber, 1997) adds a cell state with **gates** (forget, input, output) that decide what to keep, add and reveal. The cell is updated mostly by addition, giving gradients a path that does not shrink at each step. GRUs are a simpler variant."),
      read("Attention", "**Attention** lets every position look directly at every other. Each token makes a query q, a key k and a value v. Scores are qᵢ·kⱼ, divided by √d (the key dimension), turned into weights with softmax, and used to average the values:\n\n**Attention(Q, K, V) = softmax(QKᵀ / √d) V**\n\nThe **transformer** (Vaswani et al., 2017) is built from attention plus small feed-forward layers, residual connections and layer normalisation. With no recurrence, all positions are processed in parallel, which is why it scales on GPUs. The ML Path's lesson 10 covers it in more depth."),
      quiz("Why is the score divided by √d?", ["Dot products of d-dimensional vectors grow with d; without scaling, softmax saturates and gradients vanish", "To make attention faster", "To normalise the values", "Because the keys are unit vectors"], 0, "If q and k have independent components of variance 1, q·k has variance d. Dividing by √d keeps the scores at a sensible scale.", undefined, true),
      quiz("Which LSTM gate decides how much of the old cell state to keep?", ["The forget gate", "The input gate", "The output gate", "The reset gate"], 0, "The forget gate multiplies the previous cell state by a number between 0 and 1. (The reset gate belongs to the GRU.)"),
      quiz("What does a transformer gain over an RNN by having no recurrence?", ["All positions can be computed in parallel", "It uses less memory on long sequences", "It no longer needs training data", "It cannot overfit"], 0, "Parallelism is the gain. The cost is that attention compares every pair of positions, so memory grows with the square of the sequence length."),
    ],
  },
  {
    id: "nn-7", title: "Training well", blurb: "Initialisation, normalisation, regularisation, and reading the curves.",
    steps: [
      read("A checklist that saves weeks", "**1. Overfit one batch first.** If the network cannot drive the loss to near zero on 10 examples, there is a bug. **2. Initialise sensibly.** He initialisation for ReLU layers keeps activations from shrinking or exploding with depth. **3. Normalise.** Batch norm (per channel, across the batch) or layer norm (per example, across features) stabilises training. **4. Pick an optimiser and a schedule.** Adam with a warm-up then decay is a strong default. **5. Regularise when validation lags training:** weight decay, dropout, data augmentation, early stopping. **6. Change one thing at a time** and log every run."),
      read("Reading curves", "Plot training and validation loss together. **Both high and flat**: underfitting; a bigger model, longer training, or a bug. **Training falls, validation rises**: overfitting; more data, augmentation, regularisation, or a smaller model. **Loss explodes to NaN**: learning rate too high, or a numerical bug (log of zero, softmax overflow). **Loss stuck from the start**: dead units, wrong labels, or the learning rate too low."),
      quiz("Training loss keeps falling but validation loss started rising at epoch 12. What is happening?", ["Overfitting", "Underfitting", "Vanishing gradients", "A data leak"], 0, "The model keeps fitting the training set while getting worse on new data. Stop at epoch 12 (early stopping) or regularise.", undefined, true),
      quiz("What does dropout do during training?", ["Randomly sets a fraction of activations to zero at each step", "Removes training examples", "Lowers the learning rate", "Deletes layers that are not learning"], 0, "Each step uses a random thinned network, so units cannot rely on particular others. At test time all units are used, with activations scaled so the expected values match."),
      quiz("Your model cannot overfit a batch of 10 examples. What is the most likely cause?", ["A bug in the model, loss or data pipeline", "Too little data", "Not enough regularisation", "The test set is too small"], 0, "Any reasonable network can memorise 10 examples. Failure means something is broken: labels misaligned, loss wrong, gradients not flowing, learning rate far off."),
      read("Where to go next", "Build micrograd (Karpathy) to own backprop, then a NumPy CNN, then train a small transformer on text you care about. The CMT 442 page in the School lists the books and the projects on the Dune ladder from Pyon to Kwisatz Haderach."),
    ],
  },
];

export const NN_PATH: Path = {
  id: "nn", name: "Neural networks", tagline: "CMT 442. From one neuron to attention, every number worked by hand.",
  lessons: L,
};
