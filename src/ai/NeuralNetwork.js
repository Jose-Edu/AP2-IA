export default class NeuralNetwork {
  constructor(layerSizes = [6, 8, 4]) {
    this.layerSizes = layerSizes;
    this.weights = [];
    this.biases = [];
    this.initialize();
  }

  initialize() {
    for (let i = 1; i < this.layerSizes.length; i += 1) {
      const rows = this.layerSizes[i];
      const cols = this.layerSizes[i - 1];
      const weightMatrix = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => (Math.random() * 2 - 1) * 0.8)
      );
      const biasVector = Array.from({ length: rows }, () => (Math.random() * 2 - 1) * 0.8);
      this.weights.push(weightMatrix);
      this.biases.push(biasVector);
    }
  }

  predict(inputs) {
    let activations = inputs.slice();
    for (let layer = 0; layer < this.weights.length; layer += 1) {
      const next = Array(this.layerSizes[layer + 1]).fill(0);
      for (let row = 0; row < this.weights[layer].length; row += 1) {
        let sum = this.biases[layer][row];
        for (let col = 0; col < this.weights[layer][row].length; col += 1) {
          sum += this.weights[layer][row][col] * activations[col];
        }
        next[row] = NeuralNetwork.activate(sum);
      }
      activations = next;
    }
    return activations;
  }

  clone() {
    const clone = new NeuralNetwork(this.layerSizes);
    clone.weights = this.weights.map((matrix) => matrix.map((row) => row.slice()));
    clone.biases = this.biases.map((vector) => vector.slice());
    return clone;
  }

  static crossover(parentA, parentB) {
    const child = new NeuralNetwork(parentA.layerSizes);
    child.weights = parentA.weights.map((matrix, layer) =>
      matrix.map((row, rowIndex) =>
        row.map((value, colIndex) =>
          Math.random() < 0.5
            ? parentA.weights[layer][rowIndex][colIndex]
            : parentB.weights[layer][rowIndex][colIndex]
        )
      )
    );
    child.biases = parentA.biases.map((vector, layer) =>
      vector.map((value, index) =>
        Math.random() < 0.5 ? parentA.biases[layer][index] : parentB.biases[layer][index]
      )
    );
    return child;
  }

  mutate(rate = 0.05, magnitude = 0.6) {
    this.weights = this.weights.map((matrix) =>
      matrix.map((row) =>
        row.map((value) => (Math.random() < rate ? value + (Math.random() * 2 - 1) * magnitude : value))
      )
    );
    this.biases = this.biases.map((vector) =>
      vector.map((value) => (Math.random() < rate ? value + (Math.random() * 2 - 1) * magnitude : value))
    );
  }

  toJSON() {
    return {
      layerSizes: this.layerSizes,
      weights: this.weights,
      biases: this.biases,
    };
  }

  static fromJSON(json) {
    const network = new NeuralNetwork(json.layerSizes);
    network.weights = json.weights.map((matrix) => matrix.map((row) => row.slice()));
    network.biases = json.biases.map((vector) => vector.slice());
    return network;
  }

  static activate(x) {
    return Math.tanh(x);
  }
}
