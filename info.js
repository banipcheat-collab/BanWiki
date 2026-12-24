// Информационное окно после взрыва
export function initInfo(app, rocketMod) {
  const modal = document.getElementById('infoModal');
  const closeBtn = document.getElementById('infoClose');

  function show() {
    modal.classList.add('visible');
    console.log('[INFO] modal shown');
  }

  function hide() {
    modal.classList.remove('visible');
    app.state.mode = 'reset';
  }

  closeBtn.addEventListener('click', hide);
  app.onExplosionDone = show;

  return { show, hide };
}
