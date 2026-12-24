const overlay = document.getElementById('infoOverlay');

export function showInfo() {
  overlay.classList.add('visible');
}

export function hideInfo() {
  overlay.classList.remove('visible');
}
