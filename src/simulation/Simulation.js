import Track from '../scene/Track.js';
import Car from '../scene/Car.js';
import GeneticAlgorithm from '../ai/GeneticAlgorithm.js';
import NeuralNetwork from '../ai/NeuralNetwork.js';

export default class Simulation {
  constructor(canvas, trackData, onStatsUpdate) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.trackData = trackData;
    this.track = new Track(trackData);
    this.onStatsUpdate = onStatsUpdate;
    this.populationSize = 200;
    this.generation = 1;
    this.bestFitness = 0;
    this.bestCheckpoint = 0;
    this.globalBestBrain = null;
    this.running = false;
    this.lastTime = 0;
    this.currentTicks = 0;
    this.maxTicks = 800;
    this.ga = new GeneticAlgorithm(this.populationSize, 2, 0.07);
    this.createPopulation();
  }

  createPopulation(brains = null) {
    const start = this.track.start;
    this.cars = [];
    if (brains && brains.length > 0) {
      this.cars.push(new Car(start, brains[0]));
      for (let i = 1; i < this.populationSize; i += 1) {
        const clone = brains[0].clone();
        clone.mutate(0.12, 0.7);
        this.cars.push(new Car(start, clone));
      }
    } else {
      for (let i = 0; i < this.populationSize; i += 1) {
        this.cars.push(new Car(start));
      }
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop.bind(this));
  }

  stop() {
    this.running = false;
    this.currentTicks = 0;
    this.cars.forEach(car => car.alive = false);
  }

  pause() {
    this.running = false;
  }

  loop(time) {
    if (!this.running) return;
    const deltaTime = Math.min(1.4, (time - this.lastTime) / 16.7);
    this.lastTime = time;
    this.update(deltaTime);
    this.render();
    if (this.running) {
      requestAnimationFrame(this.loop.bind(this));
    }
  }

  update(deltaTime) {
    this.currentTicks += 1;

    this.cars.forEach((car) => {
      if (!car.alive) return;
      car.update(this.track, deltaTime);
      if (this.track.collides(car)) {
        car.alive = false;
        car.speed = 0;
      } else {
        this.track.checkCheckpoint(car);
      }
    });

    const aliveCars = this.cars.filter((car) => car.alive).length;
    const bestCar = this.cars.reduce((best, car) => (car.fitness > (best?.fitness ?? -Infinity) ? car : best), null);
    if (bestCar && bestCar.fitness >= this.bestFitness) {
      this.bestFitness = bestCar.fitness;
      this.bestCheckpoint = bestCar.checkpointIndex;
      this.globalBestBrain = bestCar.brain.clone();
    }

    this.updateStats(aliveCars);

    const timeoutOccurred = this.currentTicks >= this.maxTicks;
    const allDead = aliveCars === 0;
    if (allDead || timeoutOccurred) {
      this.nextGeneration();
    }
  }

  nextGeneration() {
    this.cars.forEach((car) => {
      car.alive = false;
    });
    const bestCar = this.cars.reduce((best, car) => (car.fitness > (best?.fitness ?? -Infinity) ? car : best), null);
    if (bestCar && bestCar.fitness > this.bestFitness) {
      this.bestFitness = bestCar.fitness;
      this.bestCheckpoint = bestCar.checkpointIndex;
      this.globalBestBrain = bestCar.brain.clone();
    }
    const nextBrains = this.ga.evolve(this.cars);
    this.generation += 1;
    this.currentTicks = 0;
    this.createPopulation(nextBrains);
  }

  render() {
    this.track.draw(this.ctx);
    const sortedCars = [...this.cars].sort((a, b) => b.fitness - a.fitness);
    const topCar = sortedCars[0];
    this.cars.forEach((car) => {
      car.draw(this.ctx, car === topCar);
    });
  }

  updateStats(aliveCars) {
    if (typeof this.onStatsUpdate === 'function') {
      this.onStatsUpdate({
        trackName: this.trackData.name,
        generation: this.generation,
        aliveCars,
        bestFitness: this.bestFitness,
        bestCheckpoint: this.bestCheckpoint,
        totalCheckpoints: this.trackData.checkpoints.length,
        bestAlive: this.cars.some((car) => car.alive),
      });
    }
  }

  getBestBrain() {
    return this.globalBestBrain || this.cars[0]?.brain || null;
  }

  loadBrain(brainJson) {
    const brain = NeuralNetwork.fromJSON(brainJson);
    this.globalBestBrain = brain.clone();
    const brains = [brain];
    for (let i = 1; i < this.populationSize; i += 1) {
      const clone = brain.clone();
      clone.mutate(0.08, 0.6);
      brains.push(clone);
    }
    this.createPopulation(brains);
    this.generation = 1;
    this.bestFitness = 0;
    this.bestCheckpoint = 0;
    this.currentTicks = 0;
    this.running = false;
    this.render();
  }
}
