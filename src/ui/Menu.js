export default class Menu {
  static populateTrackSelect(selectElement, tracks) {
    selectElement.innerHTML = '';
    tracks.forEach((track, index) => {
      const option = document.createElement('option');
      option.value = index;
      option.textContent = track.name;
      selectElement.appendChild(option);
    });
  }
}
