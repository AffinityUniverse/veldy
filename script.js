(() => {
  const frame = document.getElementById('veldy-live');
  const syncSize = () => {
    frame.style.width = `${window.innerWidth}px`;
    frame.style.height = `${window.innerHeight}px`;
  };
  syncSize();
  window.addEventListener('resize', syncSize, { passive: true });
})();
