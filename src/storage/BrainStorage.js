import NeuralNetwork from '../ai/NeuralNetwork.js';

const STORAGE_KEY = 'autonomousCarBestBrain';

export default class BrainStorage {
  static save(brain) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(brain.toJSON()));
  }

  static load() {
    const payload = localStorage.getItem(STORAGE_KEY);
    if (!payload) return null;
    try {
      return NeuralNetwork.fromJSON(JSON.parse(payload));
    } catch (error) {
      console.warn('Falha ao carregar cérebro salvo', error);
      return null;
    }
  }

  static export(brain, fileName = 'best-car-brain.json') {
    const payload = JSON.stringify(brain.toJSON(), null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}
