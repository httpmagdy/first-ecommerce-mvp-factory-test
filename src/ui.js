export function setState(container, { title, message, tone = "info", loading = false }) {
  container.dataset.tone = tone;
  container.hidden = false;
  container.innerHTML = `
    ${loading ? '<div class="state-card__spinner" aria-hidden="true"></div>' : ""}
    <div>
      <h3>${title}</h3>
      <p>${message}</p>
    </div>
  `;
}
