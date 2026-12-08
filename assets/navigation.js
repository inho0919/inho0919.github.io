(() => {
  "use strict";

  let main = document.getElementById("main-content");
  if (!main || !document.body.dataset.siteRoot || !window.fetch || !window.AbortController ||
      !window.DOMParser || !history.pushState) return;

  const siteRoot = new URL(document.body.dataset.siteRoot, location.href);
  const positions = new Map();
  const session = Date.now().toString(36);
  let sequence = 0;
  let request;
  let currentURL = new URL(location.href);

  function entryState() {
    return { ...history.state, kapshipEntry: session + "-" + (++sequence) };
  }

  let activeEntry = history.state?.kapshipEntry;
  if (!activeEntry) {
    const state = entryState();
    history.replaceState(state, "", location.href);
    activeEntry = state.kapshipEntry;
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  function isPage(url) {
    return url.origin === siteRoot.origin && url.pathname.startsWith(siteRoot.pathname) &&
      (!url.pathname.split("/").pop().includes(".") || /\.html?$/i.test(url.pathname));
  }

  function changeMain(page, nextMain) {
    main.replaceWith(nextMain);
    main = nextMain;
    document.title = page.title;
    const description = document.querySelector('meta[name="description"]');
    const nextDescription = page.querySelector('meta[name="description"]');
    if (description && nextDescription) description.content = nextDescription.content;
    for (const link of document.querySelectorAll("a[data-nav]")) {
      if (link.dataset.nav === main.dataset.section) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  function focusAndScroll(hash, savedPosition) {
    let target;
    if (hash) {
      let id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch { /* Use the literal fragment. */ }
      target = document.getElementById(id) || document.getElementsByName(id)[0];
    }
    const focusTarget = target instanceof HTMLElement ? target : main;
    if (target && focusTarget.tabIndex < 0 && !focusTarget.hasAttribute("tabindex")) {
      focusTarget.setAttribute("tabindex", "-1");
      focusTarget.addEventListener("blur", () => focusTarget.removeAttribute("tabindex"), { once: true });
    }
    focusTarget.focus({ preventScroll: true });
    if (savedPosition) window.scrollTo(savedPosition.x, savedPosition.y);
    else if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  async function navigate(url, isBackOrForward) {
    request?.abort();
    const controller = new AbortController();
    request = controller;
    let page;
    let nextMain;

    try {
      if (currentURL.pathname !== url.pathname || currentURL.search !== url.search) {
        main.setAttribute("aria-busy", "true");
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: "text/html" },
          mode: "same-origin"
        });
        if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
          throw new Error("Page unavailable");
        }
        const finalURL = new URL(response.url);
        if (!isPage(finalURL)) throw new Error("Unsupported destination");
        finalURL.hash = url.hash;
        url = finalURL;
        page = new DOMParser().parseFromString(await response.text(), "text/html");
        nextMain = page.querySelector("main#main-content[data-section]");
        if (!nextMain || page.body.dataset.siteRoot !== document.body.dataset.siteRoot) {
          throw new Error("Page uses another layout");
        }
      }
      if (controller.signal.aborted) return;

      positions.set(activeEntry, { x: window.scrollX, y: window.scrollY });
      if (isBackOrForward) {
        if (!history.state?.kapshipEntry || url.href !== location.href) {
          history.replaceState(history.state?.kapshipEntry ? history.state : entryState(), "", url);
        }
      } else if (url.href !== location.href) {
        history.pushState(entryState(), "", url);
      }
      activeEntry = history.state.kapshipEntry;
      currentURL = url;
      if (nextMain) changeMain(page, nextMain);
      focusAndScroll(url.hash, isBackOrForward ? positions.get(activeEntry) : null);
    } catch {
      if (controller.signal.aborted) return;
      if (isBackOrForward) location.reload();
      else location.assign(url.href);
    } finally {
      if (request === controller) {
        main.removeAttribute("aria-busy");
        request = undefined;
      }
    }
  }

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download") || link.relList.contains("external") ||
        (link.target && link.target.toLowerCase() !== "_self")) return;
    const url = new URL(link.href);
    if (!isPage(url) || url.hash.includes(":~:text=")) return;
    event.preventDefault();
    navigate(url, false);
  });

  window.addEventListener("popstate", () => navigate(new URL(location.href), true));
})();
