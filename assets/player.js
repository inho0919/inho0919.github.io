(() => {
  const player = document.querySelector(".vinyl-player");
  if (!player) return;

  const avatar = player.querySelector(".vinyl-avatar");
  avatar.addEventListener("error", () => { avatar.hidden = true; });
  if (avatar.complete && !avatar.naturalWidth) avatar.hidden = true;

  const details = player.querySelector(".vinyl-widget-details");
  const frame = player.querySelector(".vinyl-widget");
  const controls = player.querySelectorAll(".vinyl-toggle, .vinyl-track-toggle");
  const symbol = player.querySelector(".vinyl-play-symbol");
  details.hidden = false;
  // Mount only this document's player. Fetched article HTML never starts another track.
  frame.src = frame.dataset.widgetSrc;

  function connectWidget() {
    if (!window.SC || !window.SC.Widget) return;
    const widget = window.SC.Widget(frame);
    const events = window.SC.Widget.Events;
    let manualPlayTimer;
    let playbackChanges = 0;

    function reflectPlayback(playing) {
      window.clearTimeout(manualPlayTimer);
      player.dataset.playing = String(playing);
      symbol.textContent = playing ? "Ⅱ" : "▶";
      for (const button of controls) {
        button.setAttribute("aria-pressed", String(playing));
      }
    }

    function playbackEvent(playing) {
      playbackChanges += 1;
      reflectPlayback(playing);
    }

    widget.bind(events.PLAY, () => playbackEvent(true));
    widget.bind(events.PAUSE, () => playbackEvent(false));
    widget.bind(events.FINISH, () => playbackEvent(false));
    widget.bind(events.ERROR, () => {
      playbackEvent(false);
      for (const button of controls) button.disabled = true;
    });
    widget.bind(events.READY, () => {
      for (const button of controls) button.disabled = false;
      // Autoplay may already have started by the time the API attaches.
      const version = playbackChanges;
      widget.isPaused((paused) => {
        if (version === playbackChanges) reflectPlayback(!paused);
      });
    });

    function togglePlayback() {
      playbackChanges += 1;
      window.clearTimeout(manualPlayTimer);
      if (player.dataset.playing === "true") {
        widget.pause();
        return;
      }
      // Mobile browsers may require a gesture inside the native player.
      manualPlayTimer = window.setTimeout(() => { details.open = true; }, 2000);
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
