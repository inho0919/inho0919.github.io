(() => {
  const player = document.querySelector(".vinyl-player");
  if (!player) return;

  const avatar = player.querySelector(".vinyl-avatar");
  avatar.addEventListener("error", () => { avatar.hidden = true; });
  if (avatar.complete && !avatar.naturalWidth) avatar.hidden = true;

  const frame = player.querySelector(".vinyl-widget");
  const controls = player.querySelectorAll(".vinyl-toggle, .vinyl-track-toggle");
  const symbol = player.querySelector(".vinyl-play-symbol");
  const range = player.querySelector(".vinyl-volume-input");
  const output = player.querySelector(".vinyl-volume-value");
  const volumeKey = "kapship.player.volume";
  let volume = Number(range.defaultValue);
  let applyVolumeToWidget;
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
    output.value = volume + "%";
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
    if (applyVolumeToWidget) applyVolumeToWidget();
  });
  // Mount only this document's player. Fetched article HTML never starts another track.
  frame.src = frame.dataset.widgetSrc;

  function connectWidget() {
    if (!window.SC || !window.SC.Widget) return;
    const widget = window.SC.Widget(frame);
    const events = window.SC.Widget.Events;
    let volumeChanges = 0;
    let autoplayPending = true;
    let wantsPlayback = false;
    let playedThisPass = false;
    let restarting = false;

    function applyVolume() {
      const version = ++volumeChanges;
      widget.setVolume(volume);
      if (!autoplayPending) return;
      // Some devices manage output themselves. Start automatically only at a verified volume.
      widget.getVolume((actual) => {
        if (version !== volumeChanges || !autoplayPending) return;
        autoplayPending = false;
        if (Number.isFinite(actual) && Math.abs(actual - volume) <= 0.01) {
          wantsPlayback = true;
          widget.play();
        }
      });
    }

    function reflectPlayback(playing) {
      player.dataset.playing = String(playing);
      symbol.textContent = playing ? "Ⅱ" : "▶";
      for (const button of controls) {
        button.setAttribute("aria-pressed", String(playing));
      }
    }

    widget.bind(events.PLAY, () => {
      if (!applyVolumeToWidget) return;
      if (!wantsPlayback) {
        widget.pause();
        return;
      }
      playedThisPass = true;
      restarting = false;
      reflectPlayback(true);
    });
    widget.bind(events.PAUSE, () => {
      // The widget may report PAUSE just before FINISH at the natural end.
      reflectPlayback(false);
    });
    widget.bind(events.FINISH, () => {
      const shouldLoop = wantsPlayback && playedThisPass;
      playedThisPass = false;
      reflectPlayback(false);
      if (shouldLoop) {
        restarting = true;
        widget.seekTo(0);
        widget.play();
      }
    });
    widget.bind(events.ERROR, () => {
      autoplayPending = false;
      wantsPlayback = false;
      playedThisPass = false;
      restarting = false;
      reflectPlayback(false);
      applyVolumeToWidget = undefined;
      for (const button of controls) button.disabled = true;
    });
    widget.bind(events.READY, () => {
      if (applyVolumeToWidget) return;
      applyVolumeToWidget = applyVolume;
      applyVolume();
      for (const button of controls) button.disabled = false;
    });

    function togglePlayback() {
      autoplayPending = false;
      if (player.dataset.playing === "true" || restarting) {
        wantsPlayback = false;
        playedThisPass = false;
        restarting = false;
        widget.pause();
        return;
      }
      wantsPlayback = true;
      widget.play();
    }

    for (const button of controls) button.addEventListener("click", togglePlayback);
  }

  if (window.SC && window.SC.Widget) {
    connectWidget();
  } else {
    const api = document.createElement("script");
    api.src = "https://w.soundcloud.com/player/api.js";
    api.addEventListener("load", connectWidget, { once: true });
    document.head.append(api);
  }
})();
