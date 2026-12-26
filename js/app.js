const STORAGE_KEY = "bcs504l_puneetha_part_b_entries";
const TOTAL_WEEKS = 16;

const form = document.getElementById("diary-form");
const formTitle = document.getElementById("form-title");
const entryIdInput = document.getElementById("entry-id");
const weekInput = document.getElementById("entry-week");
const dateInput = document.getElementById("entry-date");
const titleInput = document.getElementById("entry-title");
const summaryInput = document.getElementById("entry-summary");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const entriesList = document.getElementById("entries-list");
const entryCount = document.getElementById("entry-count");
const progressText = document.getElementById("progress-text");
const progressBarFill = document.getElementById("progress-bar-fill");

function loadEntries() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function getSelectedPOs() {
  return Array.from(
    document.querySelectorAll('#po-checkboxes input[type="checkbox"]:checked')
  ).map((cb) => cb.value);
}

function setSelectedPOs(pos = []) {
  document
    .querySelectorAll('#po-checkboxes input[type="checkbox"]')
    .forEach((cb) => {
      cb.checked = pos.includes(cb.value);
    });
}

function resetForm() {
  form.reset();
  entryIdInput.value = "";
  formTitle.textContent = "Add Weekly Entry";
  submitBtn.textContent = "Save Entry";
  cancelBtn.hidden = true;
}

function renderEntries() {
  const entries = loadEntries().sort((a, b) => Number(a.week) - Number(b.week));
  entryCount.textContent = entries.length;

  const uniqueWeeks = new Set(entries.map((e) => Number(e.week))).size;
  const pct = Math.min(100, Math.round((uniqueWeeks / TOTAL_WEEKS) * 100));
  progressText.textContent = `${uniqueWeeks} / ${TOTAL_WEEKS} Weeks Logged (${pct}%)`;
  progressBarFill.style.width = `${pct}%`;

  if (entries.length === 0) {
    entriesList.innerHTML =
      '<p class="empty-state">No entries logged yet. Add your first weekly entry above.</p>';
    return;
  }

  entriesList.innerHTML = "";
  entries.forEach((entry) => {
    const item = document.createElement("article");
    item.className = "entry-item";

    const badgesHtml = (entry.pos || [])
      .map((po) => `<span class="po-badge">${po}</span>`)
      .join("");

    item.innerHTML = `
      <div class="entry-top">
        <div>
          <div class="entry-meta">Week ${entry.week} &bull; ${entry.date}</div>
          <div class="entry-title"></div>
        </div>
      </div>
      <p class="entry-summary"></p>
      <div class="po-badges">${badgesHtml}</div>
      <div class="entry-actions">
        <button type="button" class="btn btn-outline edit-btn" data-id="${entry.id}">Edit</button>
        <button type="button" class="btn btn-danger delete-btn" data-id="${entry.id}">Delete</button>
      </div>
    `;

    item.querySelector(".entry-title").textContent = entry.title;
    item.querySelector(".entry-summary").textContent = entry.summary;

    entriesList.appendChild(item);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const entries = loadEntries();
  const existingId = entryIdInput.value;

  const entryData = {
    id: existingId || String(Date.now()),
    week: Number(weekInput.value),
    date: dateInput.value,
    title: titleInput.value.trim(),
    summary: summaryInput.value.trim(),
    pos: getSelectedPOs(),
  };

  if (existingId) {
    const idx = entries.findIndex((item) => item.id === existingId);
    if (idx !== -1) entries[idx] = entryData;
  } else {
    entries.push(entryData);
  }

  saveEntries(entries);
  resetForm();
  renderEntries();
});

cancelBtn.addEventListener("click", resetForm);

entriesList.addEventListener("click", (e) => {
  const target = e.target;
  const id = target.dataset.id;
  if (!id) return;

  if (target.classList.contains("edit-btn")) {
    const entry = loadEntries().find((item) => item.id === id);
    if (!entry) return;
    entryIdInput.value = entry.id;
    weekInput.value = entry.week;
    dateInput.value = entry.date;
    titleInput.value = entry.title;
    summaryInput.value = entry.summary;
    setSelectedPOs(entry.pos);
    formTitle.textContent = `Edit Week ${entry.week} Entry`;
    submitBtn.textContent = "Update Entry";
    cancelBtn.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (target.classList.contains("delete-btn")) {
    const updated = loadEntries().filter((item) => item.id !== id);
    saveEntries(updated);
    renderEntries();
  }
});

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

document.getElementById("export-json-btn").addEventListener("click", () => {
  const entries = loadEntries();
  downloadFile(
    JSON.stringify(entries, null, 2),
    "puneetha-internship-diary.json",
    "application/json"
  );
});

document.getElementById("export-csv-btn").addEventListener("click", () => {
  const entries = loadEntries();
  const header = ["Week", "Date", "Title", "Summary", "POs"];
  const escapeCsv = (val) => `"${String(val).replace(/"/g, '""')}"`;
  const rows = entries.map((e) =>
    [e.week, e.date, e.title, e.summary, (e.pos || []).join("; ")]
      .map(escapeCsv)
      .join(",")
  );
  downloadFile(
    [header.join(","), ...rows].join("\n"),
    "puneetha-internship-diary.csv",
    "text/csv"
  );
});

renderEntries();