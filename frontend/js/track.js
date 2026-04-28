const API_BASE = "http://localhost:5000/api";
const trackForm = document.getElementById("trackForm");
const trackResult = document.getElementById("trackResult");

if (trackForm) {
  trackForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const trackingId = document.getElementById("trackingId").value.trim();

    try {
      const response = await fetch(`${API_BASE}/complaints/track/${trackingId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Tracking failed");
      trackResult.textContent = JSON.stringify(
        {
          trackingId: data.trackingId,
          title: data.title,
          status: data.status,
          priority: data.priority,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        },
        null,
        2
      );
    } catch (error) {
      trackResult.textContent = error.message;
    }
  });
}
