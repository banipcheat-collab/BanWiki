export function initInfo(app) {
  const modal = document.getElementById('modal');
  const closeBtn = document.getElementById('modalClose');

  function show() {
    modal.classList.add('visible');
    console.log('[INFO] modal shown');
  }
  function hide() {
    modal.classList.remove('visible');
    if (app.resetScene) app.resetScene();
  }

  closeBtn.addEventListener('click', hide);
  app.onExplosionDone = show;

  return { show, hide };
}
