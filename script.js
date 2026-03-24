const API_BASE = "https://web-production-13232.up.railway.app";

document.getElementById("scanBtn").addEventListener("click", async () => {

    const url = document.getElementById("urlInput").value;

    if (!url) {
        alert("Please enter a URL");
        return;
    }

    const resultDiv = document.getElementById("result");
    const loading = document.getElementById("loading");
    const button = document.getElementById("scanBtn");

    resultDiv.classList.add("hidden");
    loading.classList.remove("hidden");

    button.textContent = "Scanning...";
    button.disabled = true;

    try {
        const response = await fetch(
            `${API_BASE}/scan?url=${encodeURIComponent(url)}`
        );

        if (!response.ok) throw new Error("Server error");

        const data = await response.json();

        const risk = data.risk_score ?? 0;

        // Status & Risk
        const statusEl = document.getElementById("status");
        const riskEl = document.getElementById("riskScore");

        statusEl.textContent = data.status || "N/A";
        riskEl.textContent = risk;

        // Color logic
        statusEl.className = "";
        const progress = document.getElementById("progressFill");

        if (risk < 30) {
            statusEl.classList.add("safe");
            progress.style.background = "#22c55e";
        } else if (risk < 70) {
            statusEl.classList.add("warning");
            progress.style.background = "#facc15";
        } else {
            statusEl.classList.add("danger");
            progress.style.background = "#ef4444";
        }

        // Progress bar animation
        progress.style.width = risk + "%";

        // Heuristic flags
        const heuristicList = document.getElementById("heuristicFlags");
        heuristicList.innerHTML = "";
        (data.heuristic_flags || []).forEach(flag => {
            const li = document.createElement("li");
            li.textContent = flag;
            heuristicList.appendChild(li);
        });

        // Behaviour flags
        const behaviourList = document.getElementById("behaviourFlags");
        behaviourList.innerHTML = "";
        (data.behaviour_flags || []).forEach(flag => {
            const li = document.createElement("li");
            li.textContent = flag;
            behaviourList.appendChild(li);
        });

        // Page info
        const pageInfo = data.page_info || {};

        document.getElementById("pageTitle").textContent = pageInfo.title || "N/A";
        document.getElementById("formsCount").textContent = pageInfo.forms ?? 0;
        document.getElementById("passwordFields").textContent = pageInfo.password_fields ?? 0;
        document.getElementById("scriptsCount").textContent = pageInfo.scripts ?? 0;

        resultDiv.classList.remove("hidden");

    } catch (error) {
        console.error(error);
        alert("Scan failed. Please try again.");
    } finally {
        loading.classList.add("hidden");
        button.textContent = "Scan";
        button.disabled = false;
    }
});
