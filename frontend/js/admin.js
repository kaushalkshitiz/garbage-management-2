const API_BASE = "http://localhost:5000/api";
const listContainer = document.getElementById("complaintsList");
const statsContainer = document.getElementById("statsCards");

function getToken() {
  return localStorage.getItem("token");
}

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

async function loadStats() {
  if (!statsContainer) return;
  const stats = await api("/stats");
  statsContainer.innerHTML = `
    <div>Total: ${stats.total}</div>
    <div>Pending: ${stats.pending}</div>
    <div>Resolved: ${stats.resolved}</div>
    <div>Resolved Today: ${stats.resolvedToday}</div>
    <div>Avg Resolution Hours: ${stats.averageResolutionHours}</div>
  `;
}

async function setStatus(id, status) {
  await api(`/complaints/${id}`, { method: "PUT", body: JSON.stringify({ status }) });
  await loadComplaints();
  await loadStats();
}

async function loadComplaints() {
  if (!listContainer) return;
  const complaints = await api("/complaints");
  listContainer.innerHTML = complaints
    .map(
      (c) => `
      <article>
        <h3>${c.title}</h3>
        <p>${c.description}</p>
        <p>Tracking ID: ${c.trackingId}</p>
        <p>Status: ${c.status}</p>
        <button data-id="${c._id}" data-status="In Progress">Mark In Progress</button>
        <button data-id="${c._id}" data-status="Resolved">Mark Resolved</button>
      </article>`
    )
    .join("");
}

if (listContainer) {
  listContainer.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;
    await setStatus(button.dataset.id, button.dataset.status);
  });

  loadComplaints().then(loadStats).catch((error) => {
    listContainer.innerHTML = `<p>${error.message}</p>`;
  });
}
