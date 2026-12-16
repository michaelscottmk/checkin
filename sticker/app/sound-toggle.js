/* Sticker Pack by Cindy Ly · cindyly.design */
// SFX toggle in the header: mutes/unmutes the peel sounds (window.sfx comes from board.js)
const button = document.getElementById("sq-sound");

if (button && window.sfx) {
  const label = button.querySelector(".sq-sound-label");

  function render() {
    const muted = window.sfx.isMuted();
    button.classList.toggle("is-muted", muted);
    button.setAttribute("aria-pressed", String(!muted));
    label.textContent = muted ? "sfx: off" : "sfx: on";
  }

  button.addEventListener("click", () => {
    window.sfx.setMuted(!window.sfx.isMuted());
    render();
  });
  document.addEventListener("sfx-mute", render);
  render();
}
