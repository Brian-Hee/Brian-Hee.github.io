(() => {
  const dock = document.querySelector("#aside-content .content-sidebar-dock");
  if (!dock) return;

  const desktop = matchMedia("(min-width: 901px)");
  const rail = dock.parentElement;
  const clearance = 76;
  let pending = false;

  function followPage() {
    pending = false;
    if (!desktop.matches || getComputedStyle(dock).position !== "sticky") return;
    const maxScroll = dock.scrollHeight - dock.clientHeight;
    if (maxScroll <= 0) return;

    const prior = dock.previousElementSibling ?? rail;
    const railEnd = rail.getBoundingClientRect().bottom + scrollY;
    const start = prior.getBoundingClientRect().bottom + scrollY - clearance;
    const end = Math.max(start + 80, railEnd - innerHeight - 145);
    const progress = Math.min(1, Math.max(0, (scrollY - start) / (end - start)));
    dock.scrollTop = progress * maxScroll;
  }

  function scheduleFollow() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(followPage);
  }

  window.addEventListener("scroll", scheduleFollow, { passive: true });
  window.addEventListener("resize", scheduleFollow, { passive: true });
  scheduleFollow();
})();
