// /links page: calendar countdown + tap-to-copy discount codes.
// Launch date and shop URL come from data attributes set by the CMS.

(function countdown() {
  const panel = document.getElementById("countdown");
  if (!panel) return;

  const end = new Date(panel.dataset.launch).getTime();
  const clock = document.getElementById("clock");
  const releasing = panel.querySelector(".cd-releasing");
  const btn = document.getElementById("cd-btn");
  const photo = document.getElementById("cd-photo");
  const d = document.getElementById("cd-d");
  const h = document.getElementById("cd-h");
  const m = document.getElementById("cd-m");
  const s = document.getElementById("cd-s");

  function launched() {
    clock.hidden = true;
    if (photo) photo.hidden = false;
    if (releasing) releasing.remove();
    btn.textContent = "Shop the calendar";
    btn.href = panel.dataset.shopUrl || "#";
  }

  if (Number.isNaN(end)) {
    // No (valid) launch date: drop the countdown, keep the notify button.
    clock.hidden = true;
    if (releasing) releasing.remove();
    return;
  }

  function tick() {
    const left = end - Date.now();
    if (left <= 0) return launched();
    clock.hidden = false;
    d.textContent = Math.floor(left / 864e5);
    h.textContent = Math.floor(left / 36e5) % 24;
    m.textContent = Math.floor(left / 6e4) % 60;
    s.textContent = String(Math.floor(left / 1e3) % 60).padStart(2, "0");
    // Re-align to the next whole second so the display doesn't drift.
    setTimeout(tick, (left % 1000) || 1000);
  }
  tick();
})();

document.querySelectorAll(".code").forEach((btn) => {
  const label = btn.textContent;
  btn.addEventListener("click", () => {
    const done = () => {
      btn.textContent = "Copied!";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = label;
        btn.classList.remove("copied");
      }, 1600);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(btn.dataset.code).then(done, done);
    else done();
  });
});
