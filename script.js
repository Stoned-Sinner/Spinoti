const optionInput = document.getElementById("optionInput");
const addBtn = document.getElementById("addBtn");
const optionList = document.getElementById("optionList");
const spinBtn = document.getElementById("spinBtn");
const clearBtn = document.getElementById("clearBtn");
const result = document.getElementById("result");
const statusText = document.getElementById("statusText");

const bulkInput = document.getElementById("bulkInput");
const importBtn = document.getElementById("importBtn");
const removeWinnerToggle = document.getElementById("removeWinnerToggle");

const presetNameInput = document.getElementById("presetNameInput");
const savePresetBtn = document.getElementById("savePresetBtn");
const presetList = document.getElementById("presetList");

const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");

let options = [];
let presets = {};
let removeWinnerAfterSpin = false;

let rotation = 0;
let isSpinning = false;

const sliceColors = [
  "#d9eafd",
  "#fce1e4",
  "#fff4cc",
  "#dff7e2",
  "#eadcff",
  "#ffdeda",
  "#d9f6f2",
  "#f8e3c7"
];

function setStatus(message) {
  statusText.textContent = message;
}

function saveOptions() {
  localStorage.setItem("wheelOptions", JSON.stringify(options));
}

function loadOptions() {
  const savedOptions = localStorage.getItem("wheelOptions");

  if (savedOptions !== null) {
    options = JSON.parse(savedOptions);
  }
}

function savePresets() {
  localStorage.setItem("wheelPresets", JSON.stringify(presets));
}

function loadPresets() {
  const savedPresets = localStorage.getItem("wheelPresets");

  if (savedPresets !== null) {
    presets = JSON.parse(savedPresets);
  }
}

function saveSettings() {
  localStorage.setItem(
    "wheelSettings",
    JSON.stringify({
      removeWinnerAfterSpin
    })
  );
}

function loadSettings() {
  const savedSettings = localStorage.getItem("wheelSettings");

  if (savedSettings !== null) {
    const parsedSettings = JSON.parse(savedSettings);
    removeWinnerAfterSpin = !!parsedSettings.removeWinnerAfterSpin;
    removeWinnerToggle.checked = removeWinnerAfterSpin;
  }
}

function updateButtonStates() {
  const disabled = isSpinning;

  addBtn.disabled = disabled;
  importBtn.disabled = disabled;
  spinBtn.disabled = disabled;
  clearBtn.disabled = disabled;
  savePresetBtn.disabled = disabled;
}

function resizeCanvasForDisplay() {
  const displayedWidth = canvas.clientWidth;
  const displayedHeight = canvas.clientHeight;

  if (canvas.width !== displayedWidth || canvas.height !== displayedHeight) {
    canvas.width = displayedWidth;
    canvas.height = displayedHeight;
  }
}

function drawWheel() {
  resizeCanvasForDisplay();

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(canvas.width, canvas.height) / 2 - 20;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (options.length === 0) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#e7e7e7";
    ctx.fill();
    ctx.strokeStyle = "#cccccc";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#333";
    ctx.font = "20px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("No options", centerX, centerY);
    return;
  }

  const sliceAngle = (Math.PI * 2) / options.length;
  const fontSize = options.length > 12 ? 12 : options.length > 8 ? 14 : 16;

  for (let i = 0; i < options.length; i++) {
    const startAngle = rotation + i * sliceAngle - Math.PI / 2;
    const endAngle = startAngle + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.closePath();

    ctx.fillStyle = sliceColors[i % sliceColors.length];
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(startAngle + sliceAngle / 2);

    ctx.fillStyle = "#222";
    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    const label = options[i];
    const maxLength = options.length > 10 ? 10 : 18;
    const shortenedLabel =
      label.length > maxLength ? label.slice(0, maxLength) + "…" : label;

    ctx.fillText(shortenedLabel, radius - 18, 0);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(centerX, centerY, 26, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#cccccc";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function renderOptions() {
  optionList.innerHTML = "";

  for (let i = 0; i < options.length; i++) {
    const li = document.createElement("li");
    li.className = "option-item";

    const span = document.createElement("span");
    span.className = "item-text";
    span.textContent = options[i];

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "small-btn";
    editBtn.disabled = isSpinning;
    editBtn.addEventListener("click", () => {
      editOption(i);
    });

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.className = "small-btn";
    removeBtn.disabled = isSpinning;
    removeBtn.addEventListener("click", () => {
      removeOption(i);
    });

    actions.appendChild(editBtn);
    actions.appendChild(removeBtn);

    li.appendChild(span);
    li.appendChild(actions);
    optionList.appendChild(li);
  }

  drawWheel();
}

function renderPresets() {
  presetList.innerHTML = "";

  const presetNames = Object.keys(presets).sort();

  for (const presetName of presetNames) {
    const li = document.createElement("li");
    li.className = "preset-item";

    const span = document.createElement("span");
    span.className = "item-text";
    span.textContent = `${presetName} (${presets[presetName].length} options)`;

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const loadBtn = document.createElement("button");
    loadBtn.textContent = "Load";
    loadBtn.className = "small-btn";
    loadBtn.disabled = isSpinning;
    loadBtn.addEventListener("click", () => {
      loadPreset(presetName);
    });

    const renameBtn = document.createElement("button");
    renameBtn.textContent = "Rename";
    renameBtn.className = "small-btn";
    renameBtn.disabled = isSpinning;
    renameBtn.addEventListener("click", () => {
      renamePreset(presetName);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "small-btn";
    deleteBtn.disabled = isSpinning;
    deleteBtn.addEventListener("click", () => {
      deletePreset(presetName);
    });

    actions.appendChild(loadBtn);
    actions.appendChild(renameBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(span);
    li.appendChild(actions);
    presetList.appendChild(li);
  }
}

function addOption() {
  const value = optionInput.value.trim();

  if (value === "") {
    setStatus("Type an option first.");
    return;
  }

  if (options.includes(value)) {
    setStatus("That option already exists.");
    return;
  }

  options.push(value);
  optionInput.value = "";
  optionInput.focus();

  saveOptions();
  renderOptions();
  setStatus(`Added "${value}".`);
}

function importOptions() {
  const rawText = bulkInput.value.trim();

  if (rawText === "") {
    setStatus("Paste some lines first.");
    return;
  }

  const lines = rawText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");

  let addedCount = 0;

  for (const line of lines) {
    if (!options.includes(line)) {
      options.push(line);
      addedCount++;
    }
  }

  bulkInput.value = "";

  saveOptions();
  renderOptions();
  setStatus(`Imported ${addedCount} option${addedCount === 1 ? "" : "s"}.`);
}

function editOption(index) {
  const currentValue = options[index];
  const newValue = prompt("Edit option:", currentValue);

  if (newValue === null) {
    return;
  }

  const trimmedValue = newValue.trim();

  if (trimmedValue === "") {
    setStatus("Option cannot be empty.");
    return;
  }

  if (options.includes(trimmedValue) && trimmedValue !== currentValue) {
    setStatus("That option already exists.");
    return;
  }

  options[index] = trimmedValue;

  saveOptions();
  renderOptions();
  setStatus(`Updated "${currentValue}" to "${trimmedValue}".`);
}

function removeOption(index) {
  const removed = options[index];
  options.splice(index, 1);

  saveOptions();
  renderOptions();
  setStatus(`Removed "${removed}".`);
}

function clearOptions() {
  const confirmed = confirm("Are you sure you want to clear all options?");

  if (!confirmed) {
    return;
  }

  options = [];
  result.textContent = "Winner: —";

  saveOptions();
  renderOptions();
  setStatus("Cleared all options.");
}

function getWinningIndex() {
  if (options.length === 0) {
    return -1;
  }

  const sliceAngle = (Math.PI * 2) / options.length;

  let normalizedRotation = rotation % (Math.PI * 2);
  if (normalizedRotation < 0) {
    normalizedRotation += Math.PI * 2;
  }

  const pointerAngle = -Math.PI / 2;
  let adjustedAngle = pointerAngle - normalizedRotation;

  while (adjustedAngle < 0) {
    adjustedAngle += Math.PI * 2;
  }

  return Math.floor(adjustedAngle / sliceAngle) % options.length;
}

function spinWheel() {
  if (options.length === 0) {
    result.textContent = "Winner: Add some options first!";
    setStatus("Nothing to spin yet.");
    return;
  }

  if (isSpinning) {
    return;
  }

  isSpinning = true;
  updateButtonStates();
  renderOptions();
  renderPresets();

  result.textContent = "Winner: —";
  setStatus("Spinning...");

  const extraSpins = Math.PI * 2 * (4 + Math.random() * 3);
  const randomOffset = Math.random() * Math.PI * 2;
  const startRotation = rotation;
  const targetRotation = rotation + extraSpins + randomOffset;
  const duration = 4000;
  const startTime = performance.now();

  function animateSpin(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);

    rotation = startRotation + (targetRotation - startRotation) * easedProgress;
    drawWheel();

    if (progress < 1) {
      requestAnimationFrame(animateSpin);
      return;
    }

    isSpinning = false;
    updateButtonStates();

    const winnerIndex = getWinningIndex();
    const winner = options[winnerIndex];

    result.textContent = `Winner: ${winner}`;
    setStatus(`The wheel landed on "${winner}".`);

    if (removeWinnerAfterSpin && winnerIndex !== -1) {
      options.splice(winnerIndex, 1);
      saveOptions();
      renderOptions();
      setStatus(`The wheel landed on "${winner}" and removed it from the list.`);
    } else {
      renderOptions();
    }

    renderPresets();
  }

  requestAnimationFrame(animateSpin);
}

function savePreset() {
  const presetName = presetNameInput.value.trim();

  if (presetName === "") {
    setStatus("Give your preset a name first.");
    return;
  }

  if (options.length === 0) {
    setStatus("Add some options before saving a preset.");
    return;
  }

  presets[presetName] = [...options];
  presetNameInput.value = "";

  savePresets();
  renderPresets();
  setStatus(`Saved preset "${presetName}".`);
}

function loadPreset(presetName) {
  options = [...presets[presetName]];
  saveOptions();
  renderOptions();
  setStatus(`Loaded preset "${presetName}".`);
}

function renamePreset(oldName) {
  const newName = prompt("Rename preset:", oldName);

  if (newName === null) {
    return;
  }

  const trimmedName = newName.trim();

  if (trimmedName === "") {
    setStatus("Preset name cannot be empty.");
    return;
  }

  if (trimmedName !== oldName && presets[trimmedName]) {
    setStatus("A preset with that name already exists.");
    return;
  }

  presets[trimmedName] = presets[oldName];
  delete presets[oldName];

  savePresets();
  renderPresets();
  setStatus(`Renamed preset "${oldName}" to "${trimmedName}".`);
}

function deletePreset(presetName) {
  const confirmed = confirm(`Delete preset "${presetName}"?`);

  if (!confirmed) {
    return;
  }

  delete presets[presetName];
  savePresets();
  renderPresets();
  setStatus(`Deleted preset "${presetName}".`);
}

addBtn.addEventListener("click", addOption);
importBtn.addEventListener("click", importOptions);
spinBtn.addEventListener("click", spinWheel);
clearBtn.addEventListener("click", clearOptions);
savePresetBtn.addEventListener("click", savePreset);

optionInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addOption();
  }
});

presetNameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    savePreset();
  }
});

removeWinnerToggle.addEventListener("change", () => {
  removeWinnerAfterSpin = removeWinnerToggle.checked;
  saveSettings();
  setStatus(
    removeWinnerAfterSpin
      ? "Remove winner after spin is on."
      : "Remove winner after spin is off."
  );
});

window.addEventListener("resize", drawWheel);

loadOptions();
loadPresets();
loadSettings();
updateButtonStates();
renderOptions();
renderPresets();
drawWheel();
setStatus("Ready.");