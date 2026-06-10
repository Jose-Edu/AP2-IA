import { tracks } from './src/data/Tracks.js';
import Simulation from './src/simulation/Simulation.js';
import BrainStorage from './src/storage/BrainStorage.js';

const elements = {
  canvas: document.getElementById('simCanvas'),
  trackSelect: document.getElementById('trackSelect'),
  startButton: document.getElementById('startButton'),
  pauseButton: document.getElementById('pauseButton'),
  saveButton: document.getElementById('saveButton'),
  exportButton: document.getElementById('exportButton'),
  loadButton: document.getElementById('loadButton'),
  brainFile: document.getElementById('brainFile'),
  currentTrackName: document.getElementById('currentTrackName'),
  generation: document.getElementById('generation'),
  aliveCars: document.getElementById('aliveCars'),
  bestFitness: document.getElementById('bestFitness'),
  checkpointProgress: document.getElementById('checkpointProgress'),
  bestCarStatus: document.getElementById('bestCarStatus'),
};

let simulation = null;
let currentTrackIndex = 0;

function populateTrackList() {
  tracks.forEach((track, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = track.name;
    elements.trackSelect.appendChild(option);
  });
}

function updateStats(stats) {
  elements.currentTrackName.textContent = stats.trackName;
  elements.generation.textContent = String(stats.generation);
  elements.aliveCars.textContent = String(stats.aliveCars);
  elements.bestFitness.textContent = stats.bestFitness.toFixed(1);
  elements.checkpointProgress.textContent = `${stats.bestCheckpoint}/${stats.totalCheckpoints}`;
  elements.bestCarStatus.textContent = stats.bestAlive ? 'Em pista' : 'Aguardando nova geração';
}

function createSimulation(trackIndex) {
  if (simulation) {
    simulation.stop();
  }

  const trackData = tracks[trackIndex];
  simulation = new Simulation(elements.canvas, trackData, updateStats);
  simulation.render();
  updateStats({
    trackName: trackData.name,
    generation: simulation.generation,
    aliveCars: simulation.cars?.filter((car) => car.alive).length ?? 0,
    bestFitness: simulation.bestFitness,
    bestCheckpoint: 0,
    totalCheckpoints: trackData.checkpoints.length,
    bestAlive: false,
  });
}

populateTrackList();
createSimulation(0);

elements.trackSelect.addEventListener('change', () => {
  currentTrackIndex = Number(elements.trackSelect.value);
  createSimulation(currentTrackIndex);
});

elements.startButton.addEventListener('click', () => {
  if (!simulation) return;
  simulation.start();
});

elements.pauseButton.addEventListener('click', () => {
  simulation?.pause();
});

elements.saveButton.addEventListener('click', () => {
  if (!simulation) return;
  const brain = simulation.getBestBrain();
  if (!brain) return;
  BrainStorage.save(brain);
  alert('Melhor cérebro salvo no LocalStorage.');
});

elements.exportButton.addEventListener('click', () => {
  if (!simulation) return;
  const brain = simulation.getBestBrain();
  if (!brain) return;
  BrainStorage.export(brain, 'best-car-brain.json');
});

elements.loadButton.addEventListener('click', () => {
  elements.brainFile.click();
});

elements.brainFile.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const text = await file.text();
  try {
    const brainData = JSON.parse(text);
    simulation?.loadBrain(brainData);
    alert('Cérebro importado com sucesso. Clique em Start para testar.');
  } catch (error) {
    alert('Falha ao importar o arquivo. Verifique o JSON.');
  }
  elements.brainFile.value = '';
});

const savedBrain = BrainStorage.load();
if (savedBrain) {
  const loadSavedButton = document.createElement('button');
  loadSavedButton.textContent = 'Carregar cérebro salvo';
  loadSavedButton.addEventListener('click', () => {
    simulation?.loadBrain(savedBrain);
    alert('Cérebro salvo carregado. Clique em Start para testar.');
  });
  elements.saveButton.insertAdjacentElement('afterend', loadSavedButton);
}
