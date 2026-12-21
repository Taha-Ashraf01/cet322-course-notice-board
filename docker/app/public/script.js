const form = document.getElementById("notice-form");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const noticesList = document.getElementById("notices-list");
const noticesCount = document.getElementById("notices-count");
const submitBtn = document.getElementById("submit-btn");
const statusMsg = document.getElementById("status-msg");

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateStr) {
  if (!dateStr) return "Just now";
  const timestamp = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T") + "Z";
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function showStatus(text) {
  statusMsg.textContent = text;
  statusMsg.classList.add("show");
  setTimeout(() => {
    statusMsg.classList.remove("show");
  }, 2500);
}

async function loadNotices() {
  const res = await fetch("/api/notices");
  const notices = await res.json();

  noticesCount.textContent = notices.length;
  noticesCount.classList.remove("bump");
  void noticesCount.offsetWidth;
  noticesCount.classList.add("bump");

  if (!notices.length) {
    noticesList.innerHTML = '<p class="empty-state">No announcements posted yet. Use the form above to publish the first notice.</p>';
    return;
  }

  noticesList.innerHTML = notices
    .map(
      (n, index) => `
      <article class="notice-item" style="animation-delay: ${Math.min(index * 70, 420)}ms">
        <div class="notice-header">
          <div class="notice-title">${escapeHtml(n.title)}</div>
          <span class="notice-date">${formatDate(n.created_at)}</span>
        </div>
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

  submitBtn.disabled = true;
  submitBtn.querySelector(".btn-text").textContent = "Posting...";

  try {
    const res = await fetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content })
    });

    if (res.ok) {
      titleInput.value = "";
      contentInput.value = "";
      showStatus("✓ Notice published");
      await loadNotices();
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector(".btn-text").textContent = "Post Notice";
  }
});

loadNotices();
