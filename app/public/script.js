const form = document.getElementById("notice-form");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const noticesList = document.getElementById("notices-list");

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

async function loadNotices() {
  const res = await fetch("/api/notices");
  const notices = await res.json();

  if (!notices.length) {
    noticesList.innerHTML = '<p class="empty-state">No announcements posted yet.</p>';
    return;
  }

  noticesList.innerHTML = notices
    .map(
      (n) => `
      <article class="notice-item">
        <div class="notice-title">${escapeHtml(n.title)}</div>
        <p class="notice-content">${escapeHtml(n.content)}</p>
      </article>
    `
    )
    .join("");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  if (!title || !content) return;

  const res = await fetch("/api/notices", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content })
  });

  if (res.ok) {
    titleInput.value = "";
    contentInput.value = "";
    await loadNotices();
  }
});

loadNotices();