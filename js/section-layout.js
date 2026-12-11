(() => {
  const path = decodeURI(location.pathname).replace(/index\.html$/, "").replace(/\/$/, "");
  const parts = path.split("/").filter(Boolean);
  const section = parts[0];
  if (section === "about" && parts.length === 1) {
    document.body.classList.add("section-reviewed", "section-about");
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
  const isNavigationPage = ["amazon", "nav", "cross-border", "alibaba", "fun"].includes(section);
  if (isNavigationPage) body.classList.add("section-sticky-directory");
  const entry = document.querySelector("#page > .article-entry, #page");
  if (isNavigationPage && entry) {
    for (const link of entry.querySelectorAll("a[href]:not([download])")) {
      const href = link.getAttribute("href").trim();
      if (!href || href.startsWith("#") || !["http:", "https:"].includes(link.protocol)) continue;
      const samePage = link.origin === location.origin && link.pathname === location.pathname && link.search === location.search;
      if (samePage) continue;
      link.target = "_blank";
      link.relList.add("noopener");
    }
  }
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

  const tags = entry?.querySelector(".tag-index-groups");
  if (tags) {
    const links = [...tags.querySelectorAll("a[data-tag-name]")];
    const groups = [...tags.querySelectorAll(".tag-index-group")];
    const { form, input } = filterField("搜索标签", "输入标签名称");
    const count = element("p", "section-count");
    const button = element("button", "section-tag-toggle");
    button.type = "button";
    count.setAttribute("role", "status");
    tags.id ||= "section-tags";
    button.setAttribute("aria-controls", tags.id);
    const secondary = links.filter(link => link.dataset.tagSecondary === "true").length;
    let expanded = false;
    function renderTags() {
      const term = input.value.trim().toLocaleLowerCase();
      let matches = 0;
      for (const link of links) {
        const name = (link.dataset.tagName || link.textContent).toLocaleLowerCase();
        link.hidden = term ? !name.includes(term) : !expanded && link.dataset.tagSecondary === "true";
        if (!link.hidden) matches++;
      }
      for (const group of groups) group.hidden = !group.querySelector("a:not([hidden])");
      count.textContent = term ? (matches ? "找到 " + matches + " 个标签" : "没有匹配的标签")
        : "显示 " + matches + " / " + links.length + " 个标签";
      button.hidden = Boolean(term) || !secondary;
      button.textContent = expanded ? "收起低频标签" : "显示其余 " + secondary + " 个标签";
      button.setAttribute("aria-expanded", String(expanded));
    }
    const controls = element("div", "tag-index-controls");
    controls.append(form, count);
    tags.before(controls);
    tags.after(button);
    input.addEventListener("input", renderTags);
    button.addEventListener("click", () => { expanded = !expanded; renderTags(); });
    renderTags();
  }

  if (["nav", "amazon"].includes(section) && entry) {
    const input = entry.querySelector("#navDirectorySearch");
    const count = entry.querySelector("#navDirectoryStatus");
    const sections = [...entry.querySelectorAll(".nav-main .nav-section")];
    const amazon = section === "amazon";
    const quick = entry.querySelector(".amazon-quick-links");
    if (amazon) {
      body.classList.add("section-amazon-directory");
      const cards = [...entry.querySelectorAll(".nav-main a.nav-item[href]")];
      for (const card of cards) {
        card.rel = "noopener noreferrer";
        const icon = card.querySelector("img");
        if (icon) {
          const iconBox = element("span", "amazon-site-icon");
          iconBox.setAttribute("aria-hidden", "true");
          const fallback = element("span", "amazon-icon-fallback", [...(card.querySelector(".name")?.textContent.trim() || "网")][0]);
          icon.before(iconBox);
          icon.alt = "";
          iconBox.append(fallback, icon);
          const showFallback = () => { icon.hidden = true; };
          icon.addEventListener("error", showFallback);
          if (icon.complete && !icon.naturalWidth) showFallback();
        }
        const arrow = element("span", "amazon-card-arrow", "↗");
        arrow.setAttribute("aria-hidden", "true");
        if (card.origin !== location.origin) card.append(arrow);
      }
      if (quick) {
        for (const name of ["领星ERP", "卖家精灵", "美国站", "DeepL翻译", "1688", "海关编码查询"]) {
          const card = cards.find(link => link.querySelector(".name")?.textContent.trim() === name);
          if (card) quick.querySelector(".nav-grid").append(card.cloneNode(true));
        }
        for (const icon of quick.querySelectorAll("img")) {
          icon.addEventListener("error", () => { icon.hidden = true; });
          if (icon.complete && !icon.naturalWidth) icon.hidden = true;
        }
      }
      const mode = entry.querySelector("#amazonFocusMode");
      if (mode) {
        let focused = false;
        try { focused = localStorage.getItem("amazon_simple_mode") === "1"; } catch {}
        function updateMode() {
          body.classList.toggle("amazon-focus-mode", focused);
          mode.textContent = focused ? "退出简洁模式" : "简洁模式";
          mode.setAttribute("aria-pressed", String(focused));
        }
        mode.addEventListener("click", () => {
          focused = !focused;
          try { localStorage.setItem("amazon_simple_mode", focused ? "1" : "0"); } catch {}
          updateMode();
          if (!focused) window.dispatchEvent(new Event('resize'));
        });
        updateMode();
      }
    }
    if (input && count) {
      const groups = sections.map(group => ({ group, links: [...group.querySelectorAll("a.nav-item[href]")] })).filter(x => x.links.length);
      function filterNavigation() {
        const query = input.value.trim().toLocaleLowerCase();
        if (quick) quick.hidden = Boolean(query) || !quick.querySelector(".nav-grid a");
        let total = 0;
        for (const { group, links } of groups) {
          let matches = 0;
          for (const link of links) {
            const market = link.closest(".amazon-market");
            const backLink = market?.querySelector(".amazon-market-back");
            const terms = [market?.textContent ?? link.textContent, link.hostname, backLink?.hostname ?? ""];
            const visible = terms.join(" ").toLocaleLowerCase().includes(query);
            (market ?? link).hidden = !visible;
            if (visible) matches++;
          }
          group.hidden = matches === 0;
          total += matches;
        }
        count.textContent = total ? "显示 " + total + (amazon ? " 项" : " 个网站") : "没有匹配的网站";
      }
      input.addEventListener("input", filterNavigation);
      for (const link of entry.querySelectorAll(".nav-sidebar a")) link.addEventListener("click", () => {
        if (input.value) {
          input.value = "";
          filterNavigation();
        }
      });
      filterNavigation();
    }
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
    const curatedNames = ["Window Swap", "Radio Garden", "故宫全景漫游", "小镇建筑师Townscaper", "Emoji Kitchen合成", "在线堆沙画", "手鼓猫", "在线弹钢琴", "AutoDraw", "Squoosh", "draw.io流程图", "TinyPNG"];
    const curated = element("section", "fun-featured");
    curated.append(element("h2", "", "值得逛"));
    const curatedGrid = element("div", "nav-grid");
    for (const name of curatedNames) {
      const card = cards.find(candidate => candidate.querySelector("h3")?.textContent.trim() === name);
      if (card) curatedGrid.append(card.cloneNode(true));
    }
    curated.append(curatedGrid);
    panel.prepend(form, curated, jumps, count);
    function renderSites() {
      const term = input.value.trim().toLocaleLowerCase();
      curated.hidden = Boolean(term) || !curatedGrid.childElementCount;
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

