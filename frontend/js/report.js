const API_BASE = "http://localhost:5000/api";
const reportForm = document.getElementById("reportForm");
const reportMessage = document.getElementById("reportMessage");

if (reportForm) {
  reportForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    reportMessage.textContent = "";

    const token = localStorage.getItem("token");
    if (!token) {
      reportMessage.textContent = "Please login before submitting a complaint.";
      return;
    }

    const payload = {
      title: document.getElementById("title")?.value?.trim() || "",
      description: document.getElementById("description")?.value?.trim() || "",
      location: document.getElementById("location")?.value?.trim() || "",
      priority: document.getElementById("priority")?.value || "Medium",
      imageUrl: document.getElementById("imageUrl")?.value?.trim() || "",
    };

    try {
      const response = await fetch(`${API_BASE}/complaints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Submission failed");
      reportMessage.textContent = `Complaint submitted. Tracking ID: ${data.trackingId}`;
      reportForm.reset();
    } catch (error) {
      reportMessage.textContent = error.message;
    }
  });
}
