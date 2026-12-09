(() => {
  const header = document.querySelector('header.soulburg-home-banner');
  if (!header) return;

  const mobile = matchMedia('(max-width: 768px)');
  let wallpaper;
  function updateWallpaperRatio() {
    if (!mobile.matches) return;
    const address = getComputedStyle(header).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
    if (!address || address === wallpaper) return;
    wallpaper = address;
    const image = new Image();
    image.onload = () => {
      if (wallpaper === address && image.naturalWidth && image.naturalHeight) {
        header.style.setProperty('--soulburg-wallpaper-ratio', image.naturalWidth + ' / ' + image.naturalHeight);
      }
    };
    image.src = address;
  }
  mobile.addEventListener('change', updateWallpaperRatio);
  new MutationObserver(updateWallpaperRatio).observe(header, { attributes: true, attributeFilter: ['style'] });
  updateWallpaperRatio();

  const categoryNav = document.querySelector(".home-filter-bar");
  const order = ["全部", "生活随笔", "思考与认知", "技术分享", "AI", "工具"];
  if (categoryNav) {
    const links = [...categoryNav.querySelectorAll("a")];
    for (const name of order) {
      const link = links.find(item => item.textContent.trim() === name);
      if (link) categoryNav.append(link);
    }
    for (const link of links) {
      if (!order.includes(link.textContent.trim())) categoryNav.append(link);
    }
  }
})();
