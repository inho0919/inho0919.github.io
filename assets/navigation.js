(() => {
  "use strict";

  let main = document.getElementById("main-content");
  if (!main) return;

  const searchForm = document.querySelector(".site-search-form");
  function normalizeSearch(text) {
    return text.normalize("NFKC").toLowerCase();
  }

  function updateSearch(url) {
    const list = main.querySelector("[data-search-results]");
    const query = list ? (url.searchParams.get("q") || "").trim() : "";
    if (searchForm) searchForm.elements.q.value = query;
    if (!list) return;

    const status = main.querySelector("[data-search-status]");
    const posts = list.querySelectorAll("[data-search-post]");
    const terms = normalizeSearch(query).split(/\s+/u).filter(Boolean);
    let count = 0;
    for (const post of posts) {
      const text = normalizeSearch(post.textContent + " " + post.dataset.searchBody);
      post.hidden = !terms.every(term => text.includes(term));
      if (!post.hidden) count++;
    }
    list.hidden = count === 0;
    if (posts.length === 0) return; // Keep the empty blog's message from Jekyll.
    if (!query) status.textContent = `전체 글 ${count}개`;
    else if (count) status.textContent = `“${query}” 검색 결과 ${count}개`;
    else status.textContent = `“${query}”에 해당하는 글이 없습니다.`;
  }

  let currentURL = new URL(location.href);
  updateSearch(currentURL);
  if (!document.body.dataset.siteRoot || !window.fetch || !window.AbortController ||
      !window.DOMParser || !history.pushState) return;

  const siteRoot = new URL(document.body.dataset.siteRoot, location.href);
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
    ["adtech", new Map([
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
  }

  function fragmentTarget(hash) {
    if (!hash) return null;
    let id = hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* Use the literal fragment. */ }
    return document.getElementById(id) || document.getElementsByName(id)[0];
  }

  function updateCategory(url) {
    const groups = [...main.querySelectorAll(".topic-group[data-topic-key]")];
    const anchor = fragmentTarget(url.hash);
    const anchorGroup = anchor?.closest(".topic-group[data-topic-key]");
    let topicKey = url.searchParams.get("topic");
    let subtopicKey = url.searchParams.get("subtopic");
    if (main.dataset.section === "projects") {
      topicKey = previousProjects.get(topicKey) || topicKey;
      subtopicKey = previousProjectStages.get(subtopicKey) || subtopicKey;
    } else if (main.dataset.section === "tech-notes") {
      subtopicKey = previousTechSubtopics.get(topicKey)?.get(subtopicKey) || subtopicKey;
    } else if (main.dataset.section === "ai-ax") {
      const match = previousAiSubtopics.get(topicKey)?.find(([, , aliases]) => aliases.includes(subtopicKey));
      if (match) [topicKey, subtopicKey] = match;
      else topicKey = previousAiTopics.get(topicKey) || topicKey;
    }
    const selectedGroup = groups.find(group => group.dataset.topicKey === topicKey) ||
      groups.find(group => group === anchorGroup);
    const subgroups = selectedGroup ? [...selectedGroup.querySelectorAll(".subtopic-group[data-subtopic-key]")] : [];
    const selectedSubgroup = subgroups.find(group => group.dataset.subtopicKey === subtopicKey) ||
      subgroups.find(group => group === anchor?.closest(".subtopic-group[data-subtopic-key]"));

    for (const group of groups) {
      group.hidden = group !== selectedGroup;
      const overview = group.querySelector("[data-topic-overview]");
      if (overview) overview.hidden = Boolean(selectedSubgroup);
      for (const subgroup of group.querySelectorAll(".subtopic-group[data-subtopic-key]")) {
        subgroup.hidden = subgroup !== selectedSubgroup;
      }
    }
    for (const overview of main.querySelectorAll(".section-overview, [data-section-overview]")) {
      overview.hidden = Boolean(selectedGroup);
    }

    const heading = main.querySelector("[data-section-title]");
    if (heading) {
      const sectionName = heading.dataset.sectionTitle;
      const topicName = selectedGroup?.dataset.topicName;
      heading.textContent = selectedSubgroup?.dataset.subtopicName || topicName || sectionName;
      const path = main.querySelector("[data-category-path]");
      if (path) {
        path.hidden = !selectedGroup;
        path.textContent = selectedGroup ? [sectionName, selectedSubgroup && topicName].filter(Boolean).join(" > ") : "";
      }
    }
    updateSidebar(main.dataset.section, selectedGroup?.dataset.topicKey || main.dataset.topicKey,
      selectedSubgroup?.dataset.subtopicKey || main.dataset.subtopicKey, Boolean(selectedSubgroup));
  }

  function updateSidebar(sectionKey, topicKey, subtopicKey, onListing) {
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

  async function navigate(url, isBackOrForward) {
    request?.abort();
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
          history.replaceState(history.state?.kapshipEntry ? history.state : entryState(), "", url);
        }
      } else if (url.href !== location.href) {
        history.pushState(entryState(), "", url);
      }
      activeEntry = history.state.kapshipEntry;
      currentURL = url;
      if (nextMain) {
        visibleBranch = undefined;
        changeMain(page, nextMain);
      }
      updateCategory(url);
      updateSearch(url);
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

  updateCategory(currentURL);

  searchForm?.addEventListener("submit", (event) => {
    const url = new URL(searchForm.action);
    if (event.defaultPrevented || !isPage(url)) return;
    event.preventDefault();
    const query = searchForm.elements.q.value.trim();
    if (query) url.searchParams.set("q", query);
    navigate(url, false);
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
