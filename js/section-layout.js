(() => {
  const path = decodeURI(location.pathname).replace(/index\.html$/, "").replace(/\/$/, "");
  const parts = path.split("/").filter(Boolean);
  const section = parts[0];
  if (section === "about" && parts.length === 1) {
    document.body.classList.add("section-reviewed", "section-about");
    const sidebar = document.querySelector("#aside-content");
    if (sidebar) {
      const headings = [...document.querySelectorAll("#page h2[id], #page h3[id]")];
      const menu = ["关于我", "站点缘起", "这里写什么", "联系方式"];
      const nav = document.createElement("nav");
      nav.className = "card-widget about-toc";
      nav.setAttribute("aria-label", "本页目录");
      const title = document.createElement("p");
      title.className = "about-toc-title";
      title.textContent = "本页目录";
      nav.append(title);
      for (const label of menu) {
        const heading = headings.find(node => node.textContent.includes(label));
        if (!heading) continue;
        const link = document.createElement("a");
        link.href = "#" + encodeURIComponent(heading.id);
        link.textContent = label;
        nav.append(link);
      }
      if (nav.querySelector("a")) sidebar.replaceChildren(nav);
    }
    return;
  }
  const articleIndex = ["archives", "categories", "tags"].includes(section);
  const shelves = ["favorites", "toolbox", "tools"];
  const directories = ["fun", "nav", "cross-border", "amazon", "alibaba", "games"];
  const pages = [...shelves, ...directories, "wallpaper", "videos", "music", "sentences", "changshi", "fengshui", "hot", "fuli", "link", "private", "files", "worldclock"];
  if (!articleIndex && !pages.includes(section)) return;

  const body = document.body;
  body.classList.add("section-reviewed");
  if (articleIndex) body.classList.add("section-article-index");
  if (shelves.includes(section) && parts.length === 1) body.classList.add("section-shelf");
  if (directories.includes(section)) body.classList.add("section-directory");
  const entry = document.querySelector("#page > .article-entry, #page");
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  function filterField(label, placeholder) {
    const form = element("label", "section-filter");
    form.append(element("span", "", label));
    const input = element("input", "section-filter-input");
    input.type = "search";
    input.placeholder = placeholder;
    form.append(input);
    return { form, input };
  }

  const archive = document.querySelector("#archive .article-sort");
  if (archive) {
    let previous;
    for (const item of archive.querySelectorAll(".article-sort-item:not(.year)")) {
      const date = item.querySelector("time")?.textContent.trim().match(/^(\d{4})-(\d{2})/);
      if (!date || date[0] === previous) continue;
      previous = date[0];
      const month = element("h2", "section-archive-month", Number(date[2]) + " 月");
      item.before(month);
    }
  }

  const tags = entry?.querySelector(".tag-cloud-list");
  if (tags) {
    const links = [...tags.querySelectorAll("a")];
    const { form, input } = filterField("搜索标签", "输入标签名称");
    const count = element("p", "section-count");
    count.setAttribute("role", "status");
    function renderTags() {
      const term = input.value.trim().toLocaleLowerCase();
      let matches = 0;
      for (const link of links) {
        link.hidden = !link.textContent.toLocaleLowerCase().includes(term);
        if (!link.hidden) matches++;
      }
      count.textContent = matches ? matches + " 个标签" : "没有匹配的标签";
    }
    tags.before(form, count);
    input.addEventListener("input", renderTags);
    renderTags();
  }

  if (section === "fun" && entry) {
    const cards = [...entry.querySelectorAll("a.nav-card")];
    const { form, input } = filterField("搜索有趣网站", "输入名称或关键词");
    const count = element("p", "section-count");
    count.setAttribute("role", "status");
    const headings = [...entry.querySelectorAll("h2, h3")].filter(node =>
      node.nextElementSibling?.querySelector("a.nav-card"));
    const jumps = element("nav", "section-jump");
    jumps.setAttribute("aria-label", "网站分类");
    for (const [i, heading] of headings.entries()) {
      heading.id ||= "fun-section-" + (i + 1);
      const link = element("a", "", heading.textContent.trim());
      link.href = "#" + heading.id;
      link.addEventListener("click", () => {
        input.value = "";
        input.dispatchEvent(new Event("input"));
      });
      jumps.append(link);
    }
    const panel = cards[0]?.closest(".container") ?? entry;
    panel.prepend(form, jumps, count);
    function renderSites() {
      const term = input.value.trim().toLocaleLowerCase();
      let matches = 0;
      for (const card of cards) {
        card.hidden = !card.textContent.toLocaleLowerCase().includes(term);
        if (!card.hidden) matches++;
      }
      for (const heading of headings) {
        const grid = heading.nextElementSibling;
        grid.hidden = !grid.querySelector("a.nav-card:not([hidden])");
        heading.hidden = grid.hidden;
      }
      count.textContent = matches ? matches + " 个网站" : "没有匹配的网站";
    }
    input.addEventListener("input", renderSites);
    renderSites();
  }

  if (section === "fuli") {
    const grid = entry?.querySelector(".fuli-grid");
    if (grid) {
      const closed = element("details", "section-ended");
      closed.append(element("summary", "", "已结束的活动"));
      const list = element("div", "fuli-grid");
      let total = 0;
      for (const card of grid.querySelectorAll(".fuli-card")) {
        const date = card.querySelector(".fuli-card-meta")?.textContent.match(/(\d{4})[.\/-](\d{1,2})[.\/-](\d{1,2})/);
        if (!date) continue;
        const cutoff = new Date(date[1] + "-" + date[2].padStart(2, "0") + "-" + date[3].padStart(2, "0") + "T23:59:59.999+08:00");
        if (!(Date.now() > cutoff.getTime())) continue;
        card.querySelector(".fuli-card-btn")?.replaceWith(element("span", "section-ended-label", "活动已结束"));
        list.append(card);
        total++;
      }
      if (total) {
        closed.querySelector("summary").textContent += "（" + total + "）";
        closed.append(list);
        grid.after(closed);
      }
    }
  }
})();
