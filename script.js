const API_BASE = "https://web-production-13232.up.railway.app";

document.getElementById("scanBtn").addEventListener("click", async () => {

    const url = document.getElementById("urlInput").value;

    if (!url) {
        alert("Please enter a URL");
        return;
    }

    const result = document.getElementById("result");
    const loading = document.getElementById("loading");
    const btn = document.getElementById("scanBtn");

    result.classList.add("hidden");
    loading.classList.remove("hidden");

    btn.disabled = true;
    btn.textContent = "Scanning...";

    try {
        const res = await fetch(`${API_BASE}/scan?url=${encodeURIComponent(url)}`);
        if (!res.ok) throw new Error("Server error");

        const data = await res.json();

        const risk = data.risk_score ?? 0;

        // Status
        const statusEl = document.getElementById("status");
        const riskEl = document.getElementById("riskScore");
        const progress = document.getElementById("progressFill");

        statusEl.textContent = data.status;
        riskEl.textContent = risk + "%";

        // Color logic
        statusEl.className = "";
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

        progress.style.width = risk + "%";

        // Lists
        const fillList = (id, arr) => {
            const el = document.getElementById(id);
            el.innerHTML = "";
            (arr || []).forEach(item => {
                const li = document.createElement("li");
                li.textContent = item;
                el.appendChild(li);
            });
        };

        fillList("heuristicFlags", data.heuristic_flags);
        fillList("behaviourFlags", data.behaviour_flags);

        // Page info
        const p = data.page_info || {};
        document.getElementById("pageTitle").textContent = p.title || "N/A";
        document.getElementById("formsCount").textContent = p.forms ?? 0;
        document.getElementById("passwordFields").textContent = p.password_fields ?? 0;
        document.getElementById("scriptsCount").textContent = p.scripts ?? 0;

        result.classList.remove("hidden");

    } catch (err) {
        alert("Scan failed. Backend may be down.");
        console.error(err);
    } finally {
        loading.classList.add("hidden");
        btn.disabled = false;
        btn.textContent = "Scan";
    }
});
