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

  const author = document.querySelector('#aside-content .card-info');
  const announcement = document.querySelector('#aside-content .card-announcement');
  const content = announcement?.querySelector('.announcement_content');
  if (author && content) {
    content.classList.add('home-intro-announcement');
    author.append(content);
    announcement.remove();
  }
  const recent = document.querySelector('#aside-content .card-recent-post');
  const picks = ['/posts/build-digital-home/', '/posts/ai-workflow-2026/', '/posts/workbuddy-invite/'];
  const articleLinks = [...document.querySelectorAll('#recent-posts a.article-title')];
  const links = picks.map(path => articleLinks.find(link => link.pathname === path)
    || document.querySelector('.home-reading-start[href="' + path + '"]')).filter(Boolean);
  const recentTitle = recent?.querySelector('.item-headline span');
  const recentItems = recent?.querySelector('.aside-list');
  if (recentTitle && recentItems && links.length >= 2) {
    recentTitle.textContent = '精选文章';
    const list = document.createElement('ul');
    list.className = 'home-featured-list';
    for (const link of links) {
      const item = document.createElement('li');
      const anchor = document.createElement('a');
      anchor.href = link.href;
      anchor.textContent = link.textContent.trim();
      item.append(anchor);
      list.append(item);
    }
    recentItems.replaceWith(list);
  }
})();
