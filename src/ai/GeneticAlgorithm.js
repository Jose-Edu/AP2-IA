import NeuralNetwork from './NeuralNetwork.js';

export default class GeneticAlgorithm {
  constructor(populationSize = 18, eliteCount = 2, mutationRate = 0.08) {
    this.populationSize = populationSize;
    this.eliteCount = eliteCount;
    this.mutationRate = mutationRate;
  }

  evolve(cars) {
    const sorted = cars.slice().sort((a, b) => b.fitness - a.fitness);
    const nextBrains = [];

    for (let i = 0; i < this.eliteCount && i < sorted.length; i += 1) {
      nextBrains.push(sorted[i].brain.clone());
    }

    while (nextBrains.length < this.populationSize) {
      const parentA = this.select(sorted);
      const parentB = this.select(sorted);
      const child = NeuralNetwork.crossover(parentA.brain, parentB.brain);
      child.mutate(this.mutationRate);
      nextBrains.push(child);
    }

    return nextBrains;
  }

  select(sorted) {
    const index = Math.floor(Math.pow(Math.random(), 2) * sorted.length);
    return sorted[index];
  }
}
