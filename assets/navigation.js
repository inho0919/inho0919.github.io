(() => {
  "use strict";

  let main = document.getElementById("main-content");
  if (!main || !document.body.dataset.siteRoot) return;

  const siteRoot = new URL(document.body.dataset.siteRoot, location.href);
  const searchURL = new URL("search/", siteRoot);
  const migratingPaths = new Set(Array.from(document.querySelectorAll(".nav-leaf[data-migrating]"),
    link => new URL(link.href).pathname.replace(/\/$/, "")));
  function isSearchPage(url) {
    return url.origin === searchURL.origin &&
      url.pathname.replace(/\/$/, "") === searchURL.pathname.replace(/\/$/, "");
  }

  function readSearchQuery(url, savedQuery = "") {
    if (!isSearchPage(url)) return "";
    if (!url.searchParams.has("q")) return savedQuery;
    const query = url.searchParams.get("q").trim();
    url.searchParams.delete("q");
    return query;
  }

  function normalizeSearch(text) {
    return text.normalize("NFKC").toLowerCase();
  }

  const pageSize = 5;

  function renderPagination(url, query, page, total) {
    const nav = main.querySelector(".pagination");
    nav.replaceChildren();
    nav.hidden = total <= 1;
    if (nav.hidden) return;

    function add(number, label, step = false) {
      const disabled = number < 1 || number > total;
      const item = document.createElement(disabled || number === page ? "span" : "a");
      item.textContent = label;
      item.setAttribute("aria-label", step ? label + " 페이지" : number + "페이지");
      if (step) item.className = "page-step";
      if (disabled) item.setAttribute("aria-disabled", "true");
      else if (number === page) item.setAttribute("aria-current", "page");
      else {
        const target = new URL(url);
        target.hash = "";
        if (number === 1) target.searchParams.delete("page");
        else target.searchParams.set("page", number);
        if (query) target.searchParams.set("q", query);
        item.href = target.href;
      }
      nav.append(item);
    }

    add(page - 1, "이전", true);
    const start = Math.max(1, Math.min(page - 2, total - 4));
    for (let i = start; i <= Math.min(total, start + 4); i++) add(i, String(i));
    add(page + 1, "다음", true);
  }

  function updateList(url, query) {
    const list = main.querySelector(".post-list");
    if (!list) return;
    const posts = Array.from(list.children);
    const form = main.querySelector(".site-search-form");
    let matches = posts;
    if (form) {
      form.hidden = false;
      form.elements.q.value = query;
      const terms = normalizeSearch(query).split(/\s+/u).filter(Boolean);
      if (terms.length) {
        matches = posts.filter(post => {
          const summary = post.querySelector(".post-summary").textContent;
          const text = normalizeSearch(summary + " " + post.dataset.searchBody);
          return terms.every(term => text.includes(term));
        });
      }
      const status = main.querySelector("[data-search-status]");
      if (!query) status.textContent = `전체 글 ${matches.length}개`;
      else if (matches.length) status.textContent = `“${query}” 검색 결과 ${matches.length}개`;
      else status.textContent = `“${query}”에 해당하는 글이 없습니다.`;
    }

    const total = Math.ceil(matches.length / pageSize);
    const requested = Number(url.searchParams.get("page"));
    const page = Number.isInteger(requested) && requested > 0 && requested <= total ? requested : 1;
    const visible = new Set(matches.slice((page - 1) * pageSize, page * pageSize));
    for (const post of posts) post.hidden = !visible.has(post);
    list.hidden = !matches.length;
    renderPagination(url, query, page, total);
  }

  let currentURL = new URL(location.href);
  const initialQuery = readSearchQuery(currentURL, history.state?.kapshipSearch || "");
  if (currentURL.href !== location.href && history.replaceState) {
    history.replaceState({ ...history.state, kapshipSearch: initialQuery }, "", currentURL);
  }
  updateList(currentURL, initialQuery);

  const positions = new Map();
  const session = Date.now().toString(36);
  let sequence = 0;
  let request;
  let visibleBranch;
  const previousProjects = new Map([["barbecue", "업무관리시스템"], ["피드뱅크", "피드-통합-솔루션"]]);
  const previousProjectStages = new Map([["설계", "시스템-설계"], ["개발-기록", "구현"]]);
  const previousAiTopics = new Map([
    ["ai-agents", "agent-engineering"],
    ["machine-learning-multimodal-ai", "ml-engineering"],
    ["ai-evaluation-operations", "ai-evaluation"]
  ]);
  // Retired leaves without a direct successor fall back to the topic or section overview.
  const previousAiSubtopics = new Map([
    ["llm-engineering", [
      ["llm-engineering", "prompting", ["프롬프트-엔지니어링", "프롬프트-체이닝", "few-shot-프롬프팅"]],
      ["llm-engineering", "context-engineering", ["컨텍스트-엔지니어링", "컨텍스트-압축과-요약", "컨텍스트-및-프롬프트-캐싱"]],
      ["llm-engineering", "structured-output", ["구조화-출력-json-schema"]],
      ["llm-engineering", "rag", ["rag-검색-증강-생성", "문서-청킹", "임베딩", "벡터-검색", "하이브리드-검색", "리랭킹", "graphrag와-지식-그래프"]],
      ["llm-engineering", "fine-tuning", ["파인튜닝", "lora와-qlora"]]
    ]],
    ["ai-agents", [
      ["agent-engineering", "harness-design", ["하네스-엔지니어링", "에이전트-스킬", "에이전트-훅"]],
      ["agent-engineering", "agent-loops", ["루프-엔지니어링", "랄프-루프", "검토-및-수정-루프"]],
      ["agent-engineering", "tool-calling", ["도구-호출-function-calling"]],
      ["agent-engineering", "multi-agent", ["서브에이전트", "멀티-에이전트-오케스트레이션", "에이전트-간-작업-인계-handoff", "에이전트-간-통신-a2a"]]
    ]],
    ["ai-evaluation-operations", [
      ["ai-evaluation", "llm-comparison", ["llm-모델-비교"]],
      ["ai-evaluation", "eval-datasets", ["평가-데이터셋과-벤치마크-설계"]],
      ["ai-evaluation", "cost-latency", ["추론-속도와-비용-최적화"]],
      ["ml-engineering", "dataset-design", ["학습-데이터-품질과-버전-관리"]],
      ["mlops", "model-serving", ["로컬-llm-실행과-서빙", "mlops와-모델-배포"]],
      ["mlops", "model-monitoring", ["llmops와-운영-모니터링", "모델-및-데이터-드리프트-감지"]]
    ]]
  ]);
  const previousTechSubtopics = new Map([
    ["data-engineering", new Map([
      ["데이터-수집", "etl-elt"],
      ["데이터-가공과-적재", "etl-elt"],
      ["데이터베이스", "database"],
      ["배치-파이프라인", "airflow"],
      ["메시징과-스트리밍", "kafka"]
    ])],
    ["data-analytics", new Map([
      ["탐색적-데이터-분석", "eda"],
      ["지표-정의와-검증", "statistics"],
      ["시각화와-리포트", "data-studio"]
    ])],
    ["backend", new Map([
      ["api-설계와-연동", "rest-api"],
      ["인증과-권한", "oauth"],
      ["php-리팩터링", "php"],
      ["소켓", "sockets"],
      ["socket", "sockets"]
    ])],
    ["infra", new Map([
      ["서비스-배포", "ci-cd"],
      ["로그와-모니터링", "health-check"]
    ])],
    ["martech", new Map([
      ["ad-platform-scripts", "trackers"],
      ["product-feeds", "feeds"],
      ["static-crawling", "scraping-static"],
      ["dynamic-crawling", "scraping-dynamic"],
      ["campaign-scheduler", "scheduler"],
      ["other-solutions", "others"],
      ["매체-스크립트", "trackers"],
      ["피드", "feeds"],
      ["정적-크롤링", "scraping-static"],
      ["동적-크롤링", "scraping-dynamic"],
      ["리포트", "reports"],
      ["매체-on-off-스케줄러", "scheduler"],
      ["기타-솔루션", "others"],
      ["광고-매체-api", "reports"],
      ["광고-성과와-전환-측정", "reports"],
      ["상품-피드", "feeds"],
      ["랜딩-페이지", "others"]
    ])]
  ]);

  function entryState(query, fromList = null) {
    return { ...history.state, kapshipEntry: session + "-" + (++sequence), kapshipSearch: query, fromList };
  }

  const canonicalURL = categoryDestination(currentURL);
  if (canonicalURL.href !== currentURL.href) {
    location.replace(canonicalURL.href);
    return;
  }
  if (!window.fetch || !window.AbortController || !window.DOMParser || !history.pushState) return;

  let activeEntry = history.state?.kapshipEntry;
  if (!activeEntry) {
    const state = entryState(initialQuery);
    history.replaceState(state, "", location.href);
    activeEntry = state.kapshipEntry;
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  function isPage(url) {
    return url.origin === siteRoot.origin && url.pathname.startsWith(siteRoot.pathname) &&
      (!url.pathname.split("/").pop().includes(".") || /\.html?$/i.test(url.pathname));
  }

  const readingMenu = document.querySelector(".reading-menu");
  const mobileScreen = window.matchMedia("(max-width: 44rem)");

  function updateReadingMenu() {
    if (!readingMenu) return;
    readingMenu.hidden = !mobileScreen.matches || !main.querySelector("article.post, .post-list");
    readingMenu.setAttribute("aria-expanded", "false");
  }

  if (readingMenu) {
    readingMenu.addEventListener("click", () => {
      const expanded = readingMenu.getAttribute("aria-expanded") === "true";
      readingMenu.setAttribute("aria-expanded", String(!expanded));
    });
    mobileScreen.addEventListener("change", updateReadingMenu);
    updateReadingMenu();
  }

  function changeMain(page, nextMain) {
    main.replaceWith(nextMain);
    main = nextMain;
    const article = main.querySelector("article.post");
    if (article && positions.has(history.state?.fromList)) {
      const back = document.createElement("button");
      back.type = "button";
      back.className = "list-return";
      back.textContent = "← 목록으로";
      back.addEventListener("click", () => history.back());
      article.append(back);
    }
    updateReadingMenu();
    document.title = page.title;
    const description = document.querySelector('meta[name="description"]');
    const nextDescription = page.querySelector('meta[name="description"]');
    if (description && nextDescription) description.content = nextDescription.content;
  }

  function fragmentTarget(hash) {
    if (!hash) return null;
    let id = hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* Use the literal fragment. */ }
    return document.getElementById(id) || document.getElementsByName(id)[0];
  }

  // Migrate bookmarks created by the former category selector to their static pages.
  function categoryDestination(url) {
    const hasQuery = url.searchParams.has("topic") || url.searchParams.has("subtopic");
    if (!hasQuery && !url.hash) return url;
    const sections = document.querySelectorAll("details.nav-section[data-section-url]");
    const section = [...sections].find(element => {
      const root = new URL(element.dataset.sectionUrl, siteRoot);
      return root.origin === url.origin && root.pathname.replace(/\/$/, "") === url.pathname.replace(/\/$/, "");
    });
    if (!section) return url;

    const topics = [...section.querySelectorAll("details.nav-topic[data-topic-url]")];
    let fragment = url.hash.slice(1);
    try { fragment = decodeURIComponent(fragment); } catch { /* Keep the raw fragment. */ }
    const [rawTopic, anchorLeaf] = fragment.split("--");
    const resolveTopic = key => topics.find(topic => topic.dataset.previousTopicKey === key)?.dataset.topicKey || key;
    const anchorTopic = resolveTopic(rawTopic);
    const sectionKey = section.dataset.sectionKey;
    const hasCategoryAnchor = topics.some(topic => topic.dataset.topicKey === anchorTopic) ||
      (sectionKey === "projects" && previousProjects.has(anchorTopic)) ||
      (sectionKey === "ai-ax" && previousAiTopics.has(anchorTopic));
    if (!hasQuery && !hasCategoryAnchor) return url;

    let topicKey = resolveTopic(url.searchParams.get("topic") || rawTopic);
    let subtopicKey = url.searchParams.get("subtopic") || anchorLeaf;
    if (sectionKey === "projects") {
      topicKey = previousProjects.get(topicKey) || topicKey;
      subtopicKey = previousProjectStages.get(subtopicKey) || subtopicKey;
    } else if (sectionKey === "tech-notes") {
      subtopicKey = previousTechSubtopics.get(topicKey)?.get(subtopicKey) || subtopicKey;
    } else if (sectionKey === "ai-ax") {
      const match = previousAiSubtopics.get(topicKey)?.find(([, , aliases]) => aliases.includes(subtopicKey));
      if (match) [topicKey, subtopicKey] = match;
      else topicKey = previousAiTopics.get(topicKey) || topicKey;
    }
    const topic = topics.find(item => item.dataset.topicKey === topicKey);
    const leaf = topic && [...topic.querySelectorAll("a[data-subtopic-key]")].find(
      item => item.dataset.subtopicKey === subtopicKey
    );
    const next = new URL(leaf?.href || topic?.dataset.topicUrl || section.dataset.sectionUrl, siteRoot);
    next.search = url.search;
    next.searchParams.delete("topic");
    next.searchParams.delete("subtopic");
    if (!hasCategoryAnchor) next.hash = url.hash;
    return next;
  }

  function updateSidebar() {
    const { section: sectionKey, topicKey, subtopicKey } = main.dataset;
    const onListing = main.querySelector("[data-category-listing]");
    const branch = [sectionKey, topicKey, subtopicKey].join("/");
    for (const section of document.querySelectorAll("details.nav-section[data-section-key]")) {
      const inSection = section.dataset.sectionKey === sectionKey;
      if (inSection && branch !== visibleBranch) section.open = true;
      for (const topic of section.querySelectorAll("details.nav-topic[data-topic-key]")) {
        const inTopic = inSection && topic.dataset.topicKey === topicKey;
        if (inTopic && branch !== visibleBranch) topic.open = true;
        for (const leaf of topic.querySelectorAll("a.nav-leaf[data-subtopic-key]")) {
          if (inTopic && leaf.dataset.subtopicKey === subtopicKey) {
            leaf.setAttribute("aria-current", onListing ? "page" : "location");
          } else {
            leaf.removeAttribute("aria-current");
          }
        }
      }
    }
    visibleBranch = branch;
    for (const link of document.querySelectorAll("a[data-nav]")) {
      if (link.dataset.nav === sectionKey) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  function focusAndScroll(hash, savedPosition) {
    const target = fragmentTarget(hash);
    const focusTarget = target instanceof HTMLElement ? target : main;
    if (target && focusTarget.tabIndex < 0 && !focusTarget.hasAttribute("tabindex")) {
      focusTarget.setAttribute("tabindex", "-1");
      focusTarget.addEventListener("blur", () => focusTarget.removeAttribute("tabindex"), { once: true });
    }
    focusTarget.focus({ preventScroll: true });
    if (savedPosition) window.scrollTo(savedPosition.x, savedPosition.y);
    else if (target) target.scrollIntoView();
    else main.scrollIntoView({ block: "start" });
  }

  async function navigate(url, isBackOrForward, submittedQuery = "") {
    url = categoryDestination(url);
    request?.abort();
    if (!isBackOrForward && migratingPaths.has(url.pathname.replace(/\/$/, ""))) {
      window.alert("자료 이관중입니다.");
      return;
    }
    const query = readSearchQuery(url, isBackOrForward ? (history.state?.kapshipSearch || "") : submittedQuery);
    const controller = new AbortController();
    request = controller;
    let page;
    let nextMain;

    try {
      if (currentURL.pathname !== url.pathname) {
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
        if (!finalURL.search && finalURL.pathname.replace(/\/$/, "") === url.pathname.replace(/\/$/, "")) {
          finalURL.search = url.search;
        }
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
          const state = history.state?.kapshipEntry ? { ...history.state, kapshipSearch: query } : entryState(query);
          history.replaceState(state, "", url);
        }
      } else if (url.href !== location.href || query !== (history.state?.kapshipSearch || "")) {
        const fromList = main.querySelector(".post-list") && nextMain?.querySelector("article.post") ? activeEntry : null;
        history.pushState(entryState(query, fromList), "", url);
      }
      activeEntry = history.state.kapshipEntry;
      currentURL = url;
      if (nextMain) {
        visibleBranch = undefined;
        changeMain(page, nextMain);
      }
      updateSidebar();
      updateList(url, query);
      focusAndScroll(url.hash, isBackOrForward ? positions.get(activeEntry) : null);
    } catch {
      if (controller.signal.aborted) return;
      if (!isBackOrForward && isSearchPage(url)) {
        history.pushState(entryState(query), "", url);
        location.reload();
      } else if (isBackOrForward) location.reload();
      else location.assign(url.href);
    } finally {
      if (request === controller) {
        main.removeAttribute("aria-busy");
        request = undefined;
      }
    }
  }

  updateSidebar();

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches(".site-search-form")) return;
    const url = new URL(form.action);
    if (event.defaultPrevented || !isPage(url)) return;
    event.preventDefault();
    const query = form.elements.q.value.trim();
    navigate(url, false, query);
  });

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
