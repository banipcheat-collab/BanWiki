// ============================================================
// ФАЙЛ 4: ИНФО-ОКНО
// ============================================================
export function initInfo(app) {
  const modal = document.getElementById('modal');
  const closeBtn = document.getElementById('modalClose');

  function show() {
    modal.classList.add('visible');
    console.log('[INFO] modal shown');
  }
  function hide() {
    modal.classList.remove('visible');
  }

  closeBtn.addEventListener('click', hide);

  // Подписываемся на событие из ракеты
  app.onExplosionDone = show;

  return { show, hide };
}
