(() => {
  const player = document.querySelector(".vinyl-player");
  if (!player) return;

  const avatar = player.querySelector(".vinyl-avatar");
  avatar.addEventListener("error", () => { avatar.hidden = true; });
  if (avatar.complete && !avatar.naturalWidth) avatar.hidden = true;

  const host = player.querySelector(".vinyl-widget-host");
  const frameTemplate = host.querySelector("template");
  const controls = player.querySelectorAll(".vinyl-toggle, .vinyl-track-toggle");
  const symbol = player.querySelector(".vinyl-play-symbol");
  const range = player.querySelector(".vinyl-volume-input");
  const volumeKey = "kapship.player.volume";
  let volume = Number(range.defaultValue);
  let frame;
  let readyWidget;
  let wantsPlayback = false;
  let playedThisPass = false;
  let restarting = false;
  try {
    const saved = window.localStorage.getItem(volumeKey);
    if (saved !== null && /^\d{1,3}$/.test(saved) && Number(saved) <= 100) {
      volume = Number(saved);
    }
  } catch {
    // The control also works when browser storage is unavailable.
  }

  function displayVolume() {
    range.value = String(volume);
    range.setAttribute("aria-valuetext", volume + "%");
  }

  displayVolume();
  range.disabled = false;
  range.addEventListener("input", () => {
    volume = Number(range.value);
    displayVolume();
    try {
      window.localStorage.setItem(volumeKey, String(volume));
    } catch {
      // Keep this tab's volume preference in memory.
    }
    readyWidget?.setVolume(volume);
  });
  function reflectPlayback(playing) {
    player.dataset.playing = String(playing);
    symbol.textContent = playing ? "Ⅱ" : "▶";
    for (const button of controls) button.setAttribute("aria-pressed", String(playing));
  }

  function resetPlayer() {
    wantsPlayback = false;
    playedThisPass = false;
    restarting = false;
    readyWidget = undefined;
    frame.remove();
    frame = undefined;
    player.removeAttribute("aria-busy");
    reflectPlayback(false);
  }

  function connectWidget(source) {
    if (frame !== source) return;
    const Widget = window.SC?.Widget;
    if (!Widget) {
      resetPlayer();
      return;
    }
    const widget = Widget(source);
    function on(event, handler) {
      widget.bind(event, () => {
        if (frame === source) handler();
      });
    }

    on(Widget.Events.READY, () => {
      if (readyWidget) return;
      readyWidget = widget;
      player.removeAttribute("aria-busy");
      reflectPlayback(false);
      widget.setVolume(volume);
      if (wantsPlayback) widget.play();
    });
    on(Widget.Events.PLAY, () => {
      if (!readyWidget || !wantsPlayback) {
        widget.pause();
        return;
      }
      playedThisPass = true;
      restarting = false;
      reflectPlayback(true);
    });
    on(Widget.Events.PAUSE, () => {
      // SoundCloud may emit PAUSE just before FINISH at the natural end.
      reflectPlayback(false);
    });
    on(Widget.Events.FINISH, () => {
      const shouldLoop = wantsPlayback && playedThisPass;
      playedThisPass = false;
      reflectPlayback(false);
      if (shouldLoop) {
        restarting = true;
        widget.seekTo(0);
        widget.play();
      }
    });
    on(Widget.Events.ERROR, resetPlayer);
  }

  function loadPlayer() {
    const source = frameTemplate.content.firstElementChild.cloneNode(true);
    frame = source;
    source.src = source.dataset.widgetSrc;
    host.append(source);
    player.setAttribute("aria-busy", "true");
    symbol.textContent = "…";

    if (window.SC?.Widget) {
      connectWidget(source);
      return;
    }
    const api = document.createElement("script");
    api.src = "https://w.soundcloud.com/player/api.js";
    api.addEventListener("load", () => connectWidget(source), { once: true });
    api.addEventListener("error", () => {
      api.remove();
      if (frame === source) resetPlayer();
    }, { once: true });
    document.head.append(api);
  }

  function togglePlayback() {
    if (!readyWidget) {
      wantsPlayback = !wantsPlayback;
      if (!frame) loadPlayer();
      else symbol.textContent = wantsPlayback ? "…" : "▶";
      return;
    }
    if (player.dataset.playing === "true" || restarting) {
      wantsPlayback = false;
      playedThisPass = false;
      restarting = false;
      readyWidget.pause();
      return;
    }
    wantsPlayback = true;
    readyWidget.play();
  }

  for (const button of controls) {
    button.addEventListener("click", togglePlayback);
    button.disabled = false;
  }
})();
