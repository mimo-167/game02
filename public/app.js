const STORAGE_KEY = "slow-farm-save-v5";
const LEGACY_STORAGE_KEY = "slow-farm-save-v4";
const WORLD_WIDTH = 2200;
const WORLD_HEIGHT = 1467;

const ITEMS = {
  coins: { name: "金币", icon: "circle-dollar-sign", use: "购买种子与交换材料" },
  wood: { name: "木材", icon: "trees", use: "建造新的农场设施" },
  radishSeed: { name: "萝卜种子", icon: "bean", use: "种植脆甜萝卜" },
  tomatoSeed: { name: "番茄种子", icon: "bean", use: "种植红番茄" },
  wheatSeed: { name: "小麦种子", icon: "wheat", use: "种植金色小麦" },
  radish: { name: "萝卜", icon: "carrot", use: "烹饪或交给商队" },
  tomato: { name: "番茄", icon: "apple", use: "烹饪、交易或居民请求" },
  wheat: { name: "小麦", icon: "wheat", use: "在烘焙坊制作面包" }
};

const CROPS = {
  radish: {
    name: "白萝卜",
    icon: "carrot",
    seed: "radishSeed",
    plantMinutes: 30,
    matureMs: 2 * 60 * 60 * 1000,
    matureLabel: "2 小时成熟",
    harvestMinutes: 30,
    color: "radish",
    rewards: { radish: 4, radishSeed: 1, coins: 3 }
  },
  tomato: {
    name: "红番茄",
    icon: "apple",
    seed: "tomatoSeed",
    plantMinutes: 45,
    matureMs: 4 * 60 * 60 * 1000,
    matureLabel: "4 小时成熟",
    harvestMinutes: 30,
    color: "tomato",
    rewards: { tomato: 5, tomatoSeed: 1, coins: 5 }
  },
  wheat: {
    name: "金色小麦",
    icon: "wheat",
    seed: "wheatSeed",
    plantMinutes: 60,
    matureMs: 6 * 60 * 60 * 1000,
    matureLabel: "6 小时成熟",
    harvestMinutes: 45,
    color: "wheat",
    rewards: { wheat: 6, wheatSeed: 1, coins: 7 }
  }
};

const PLOTS = [
  { id: "plot-1", x: 720, y: 650, unlockAt: 1 },
  { id: "plot-2", x: 940, y: 650, unlockAt: 1 },
  { id: "plot-3", x: 1160, y: 650, unlockAt: 3 },
  { id: "plot-4", x: 820, y: 835, unlockAt: 5 },
  { id: "plot-5", x: 1040, y: 835, unlockAt: 7 },
  { id: "plot-6", x: 1260, y: 835, unlockAt: 9 },
  { id: "plot-7", x: 610, y: 1015, unlockAt: 12 },
  { id: "plot-8", x: 830, y: 1015, unlockAt: 15 },
  { id: "plot-9", x: 1050, y: 1015, unlockAt: 18 }
];

const BUILDINGS = {
  bakery: {
    name: "小烘焙坊",
    icon: "croissant",
    unlockAt: 4,
    cost: { wood: 5, coins: 8 },
    description: "以后可以把小麦做成面包"
  },
  workshop: {
    name: "木工坊",
    icon: "hammer",
    unlockAt: 8,
    cost: { wood: 8, coins: 12 },
    description: "制作围栏和家具"
  },
  greenhouse: {
    name: "玻璃花房",
    icon: "flower-2",
    unlockAt: 12,
    cost: { wood: 10, coins: 18 },
    description: "为稀有花留一块温暖地方"
  }
};

const defaultState = {
  version: 5,
  tutorialDone: false,
  completedFocus: 0,
  inventory: {
    coins: 20,
    wood: 10,
    radishSeed: 3,
    tomatoSeed: 2,
    wheatSeed: 1
  },
  plots: {},
  buildings: [],
  activeFocus: null,
  camera: null,
  journal: [
    { at: Date.now(), text: "来到这片草地。小木屋旁边还有很多地方可以慢慢开垦。" }
  ]
};

let state = loadState();
let selectedPlotId = null;
let selectedDuration = 30;
let setupMode = "custom";
let placementType = null;
let focusTimer = null;
let worldTimer = null;
let toastTimer = null;
let pointer = null;
let camera = state.camera || { x: 0, y: 0 };

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const elements = {
  game: $("#game"),
  viewport: $("#worldViewport"),
  world: $("#world"),
  plotLayer: $("#plotLayer"),
  buildingLayer: $("#buildingLayer"),
  placementGhost: $("#placementGhost"),
  placementBar: $("#placementBar"),
  coinCount: $("#coinCount"),
  levelText: $("#levelText"),
  levelProgress: $("#levelProgress"),
  questNote: $("#questNote"),
  questTitle: $("#questTitle"),
  questDescription: $("#questDescription"),
  questActionButton: $("#questActionButton"),
  activeFocusChip: $("#activeFocusChip"),
  activeFocusName: $("#activeFocusName"),
  activeFocusTime: $("#activeFocusTime"),
  panHint: $("#panHint"),
  seedDialog: $("#seedDialog"),
  cropChoices: $("#cropChoices"),
  plantRealityInput: $("#plantRealityInput"),
  focusSetupDialog: $("#focusSetupDialog"),
  customFocusInput: $("#customFocusInput"),
  durationOptions: $("#durationOptions"),
  startCustomFocusButton: $("#startCustomFocusButton"),
  focusDialog: $("#focusDialog"),
  focusObject: $("#focusObject"),
  focusTitle: $("#focusTitle"),
  focusClock: $("#focusClock"),
  focusTrack: $("#focusTrack"),
  focusMessage: $("#focusMessage"),
  pauseDialog: $("#pauseDialog"),
  harvestDialog: $("#harvestDialog"),
  harvestTitle: $("#harvestTitle"),
  harvestPreview: $("#harvestPreview"),
  harvestCopy: $("#harvestCopy"),
  rewardList: $("#rewardList"),
  inventoryDialog: $("#inventoryDialog"),
  inventoryGrid: $("#inventoryGrid"),
  buildDialog: $("#buildDialog"),
  buildingChoices: $("#buildingChoices"),
  journalDialog: $("#journalDialog"),
  journalSummary: $("#journalSummary"),
  journalList: $("#journalList"),
  settingsDialog: $("#settingsDialog"),
  toast: $("#toast")
};

function loadState() {
  try {
    const current = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (current?.version === 5) {
      return {
        ...structuredClone(defaultState),
        ...current,
        inventory: { ...defaultState.inventory, ...current.inventory },
        plots: { ...current.plots },
        buildings: [...(current.buildings || [])],
        journal: [...(current.journal || defaultState.journal)]
      };
    }

    const legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY));
    if (legacy?.version === 4) {
      const migrated = structuredClone(defaultState);
      migrated.inventory.coins = Math.max(20, legacy.inventory?.coins || 0);
      migrated.inventory.wood = Math.max(10, legacy.inventory?.wood || 0);
      migrated.completedFocus = Math.min(legacy.completed || 0, 3);
      migrated.tutorialDone = migrated.completedFocus > 0;
      migrated.journal.unshift({ at: Date.now(), text: "旧农场的基础物资已经搬进了新仓库。" });
      return migrated;
    }
  } catch (error) {
    console.warn("存档读取失败，将从一片新草地开始。", error);
  }
  return structuredClone(defaultState);
}

function saveState() {
  state.camera = camera;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons({ attrs: { "stroke-width": 1.8 } });
}

function formatDuration(seconds) {
  const safe = Math.max(0, Math.ceil(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours) return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatMaturity(ms) {
  if (ms <= 0) return "可以收获";
  const minutes = Math.ceil(ms / 60000);
  if (minutes < 60) return `${minutes} 分钟后成熟`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} 小时 ${remainder} 分后成熟` : `${hours} 小时后成熟`;
}

function itemLabel(items) {
  return Object.entries(items).map(([id, amount]) => `${ITEMS[id].name} ×${amount}`).join("、");
}

function hasCost(cost) {
  return Object.entries(cost).every(([id, amount]) => (state.inventory[id] || 0) >= amount);
}

function spend(cost) {
  Object.entries(cost).forEach(([id, amount]) => {
    state.inventory[id] = (state.inventory[id] || 0) - amount;
  });
}

function addItems(items) {
  Object.entries(items).forEach(([id, amount]) => {
    state.inventory[id] = (state.inventory[id] || 0) + amount;
  });
}

function plotState(id) {
  return state.plots[id] || { status: "empty", crop: null, readyAt: null };
}

function unlockedPlots() {
  return PLOTS.filter((plot) => state.completedFocus >= plot.unlockAt);
}

function updateMaturePlots() {
  let changed = false;
  Object.values(state.plots).forEach((plot) => {
    if (plot.status === "growing" && Date.now() >= plot.readyAt) {
      plot.status = "ready";
      changed = true;
    }
  });
  if (changed) {
    addJournal("田里有作物成熟了。它会一直等到你准备好收获。");
    saveState();
  }
  return changed;
}

function render() {
  updateMaturePlots();
  renderHud();
  renderPlots();
  renderBuildings();
  renderQuest();
  renderActiveFocus();
  renderFrontiers();
  applyCamera();
  refreshIcons();
}

function renderHud() {
  const level = Math.floor(state.completedFocus / 4) + 1;
  const progress = (state.completedFocus % 4) / 4 * 100;
  elements.coinCount.textContent = state.inventory.coins || 0;
  elements.levelText.textContent = `草地等级 ${level}`;
  elements.levelProgress.style.width = `${progress}%`;
}

function renderPlots() {
  const visiblePlots = state.tutorialDone ? unlockedPlots() : [PLOTS[0]];
  elements.plotLayer.innerHTML = visiblePlots.map((plot) => {
    const current = plotState(plot.id);
    const crop = current.crop ? CROPS[current.crop] : null;
    const tutorialLocked = !state.tutorialDone;
    let content = tutorialLocked
      ? `<span class="plot-plus"><i data-lucide="shovel"></i></span><small>等待开垦</small>`
      : `<span class="plot-plus"><i data-lucide="plus"></i></span><small>空田</small>`;
    if (current.status === "growing") {
      content = `
        <img class="crop-art crop-${crop.color}" src="./assets/crop-${crop.color}-v4.png" alt="">
        <span class="crop-timer"><i data-lucide="clock-3"></i>${formatMaturity(current.readyAt - Date.now())}</span>
      `;
    }
    if (current.status === "ready") {
      content = `
        <img class="crop-art crop-${crop.color} is-ready" src="./assets/crop-${crop.color}-v4.png" alt="">
        <span class="crop-timer ready"><i data-lucide="hand"></i>点击收获</span>
      `;
    }
    return `
      <button class="farm-plot is-${current.status} ${tutorialLocked ? "is-tutorial-locked" : ""}"
        type="button" data-plot="${plot.id}" ${tutorialLocked ? "disabled" : ""}
        style="left:${plot.x}px;top:${plot.y}px"
        aria-label="${tutorialLocked ? "等待完成新手任务后开垦" : current.status === "empty" ? "空田" : crop.name}">
        <img class="plot-art" src="./assets/field-tile-v4.png" alt="">
        ${content}
      </button>
    `;
  }).join("");
}

function renderBuildings() {
  elements.buildingLayer.innerHTML = state.buildings.map((building) => {
    const definition = BUILDINGS[building.type];
    return `
      <button class="placed-building building-${building.type}" type="button"
        style="left:${building.x}px;top:${building.y}px" data-building-id="${building.id}"
        aria-label="${definition.name}">
        <span class="building-art"><i data-lucide="${definition.icon}"></i></span>
        <small>${definition.name}</small>
      </button>
    `;
  }).join("");
}

function renderQuest() {
  let title;
  let description;
  let action;
  let handler;

  if (!state.tutorialDone) {
    title = "收拾一下桌面吧";
    description = "先给现实里的自己腾出一小块清爽空间。";
    action = "开始 5 分钟";
    handler = () => startFocus({
      kind: "tutorial",
      title: "收拾一下桌面吧",
      message: "先在等待的过程中收拾一下桌面吧。",
      total: 5 * 60
    });
  } else {
    const ready = unlockedPlots().find((plot) => plotState(plot.id).status === "ready");
    const empty = unlockedPlots().find((plot) => plotState(plot.id).status === "empty");
    const next = PLOTS.find((plot) => plot.unlockAt > state.completedFocus);
    if (ready) {
      const crop = CROPS[plotState(ready.id).crop];
      title = `${crop.name}成熟了`;
      description = "它不会枯萎。准备好时，再留一段时间把它收进仓库。";
      action = "去田边看看";
      handler = () => centerOnPlot(ready.id);
    } else if (empty) {
      title = "种下一块新田";
      description = "选择作物，也为现实里的任务留出同样一段时间。";
      action = "选择种子";
      handler = () => openSeedDialog(empty.id);
    } else {
      title = "田里正在慢慢生长";
      description = next
        ? `再完成 ${next.unlockAt - state.completedFocus} 次专注，草地边缘会出现新的田。`
        : "这里已经有了许多小田。今天慢慢来就好。";
      action = "自定义专注";
      handler = openCustomFocus;
    }
  }

  elements.questTitle.textContent = title;
  elements.questDescription.textContent = description;
  elements.questActionButton.textContent = action;
  elements.questActionButton.onclick = handler;
}

function renderActiveFocus() {
  if (!state.activeFocus) {
    elements.activeFocusChip.hidden = true;
    return;
  }
  elements.activeFocusChip.hidden = false;
  elements.activeFocusName.textContent = state.activeFocus.title;
  elements.activeFocusTime.textContent = formatDuration(state.activeFocus.remaining);
}

function renderFrontiers() {
  $$(".frontier").forEach((frontier) => {
    const required = frontier.dataset.frontier === "west" ? 6 : 10;
    frontier.classList.toggle("is-open", state.completedFocus >= required);
    frontier.querySelector("span").textContent = state.completedFocus >= required
      ? "新草地已经开垦"
      : `完成 ${required} 次专注后开垦`;
  });
}

function initializeCamera() {
  if (state.camera) {
    camera = { ...state.camera };
  } else {
    const focusX = state.tutorialDone ? 1040 : 815;
    const focusY = state.tutorialDone ? 780 : 716;
    camera.x = elements.viewport.clientWidth / 2 - focusX;
    camera.y = elements.viewport.clientHeight / 2 - focusY;
  }
  clampCamera();
  applyCamera();
}

function clampCamera() {
  const minX = Math.min(0, elements.viewport.clientWidth - WORLD_WIDTH);
  const minY = Math.min(0, elements.viewport.clientHeight - WORLD_HEIGHT);
  camera.x = Math.max(minX, Math.min(0, camera.x));
  camera.y = Math.max(minY, Math.min(0, camera.y));
}

function applyCamera() {
  elements.world.style.transform = `translate3d(${camera.x}px, ${camera.y}px, 0)`;
}

function centerOnPlot(plotId) {
  const plot = PLOTS.find((entry) => entry.id === plotId);
  if (!plot) return;
  camera.x = elements.viewport.clientWidth / 2 - plot.x - 90;
  camera.y = elements.viewport.clientHeight / 2 - plot.y - 70;
  clampCamera();
  applyCamera();
  saveState();
  elements.questNote.classList.add("is-hidden");
}

function handlePlot(plotId) {
  if (placementType || state.activeFocus) {
    if (state.activeFocus) showToast("先完成或暂停正在进行的专注吧。");
    return;
  }
  const current = plotState(plotId);
  if (current.status === "empty") openSeedDialog(plotId);
  if (current.status === "growing") {
    const crop = CROPS[current.crop];
    showToast(`${crop.name}${formatMaturity(current.readyAt - Date.now())}。成熟期间可以做别的事。`);
  }
  if (current.status === "ready") openHarvestSetup(plotId);
}

function openSeedDialog(plotId) {
  if (state.activeFocus) {
    showToast("一次只专注一件事就很好。");
    return;
  }
  selectedPlotId = plotId;
  elements.plantRealityInput.value = "";
  elements.cropChoices.innerHTML = Object.entries(CROPS).map(([id, crop]) => {
    const available = (state.inventory[crop.seed] || 0) > 0;
    return `
      <button class="choice-card crop-choice" type="button" data-crop="${id}" ${available ? "" : "disabled"}>
        <span class="choice-icon crop-swatch ${crop.color}"><i data-lucide="${crop.icon}"></i></span>
        <span><strong>${crop.name}</strong><small>播种专注 ${crop.plantMinutes} 分钟 · ${crop.matureLabel}</small></span>
        <b>${ITEMS[crop.seed].name} ×${state.inventory[crop.seed] || 0}</b>
      </button>
    `;
  }).join("");
  elements.seedDialog.showModal();
  refreshIcons();
}

function chooseCrop(cropId) {
  const crop = CROPS[cropId];
  const reality = elements.plantRealityInput.value.trim();
  if (!reality) {
    showToast("先写下这段时间要完成的现实任务吧。");
    elements.plantRealityInput.focus();
    return;
  }
  if ((state.inventory[crop.seed] || 0) < 1) {
    showToast(`${ITEMS[crop.seed].name}不够了。`);
    return;
  }
  state.inventory[crop.seed] -= 1;
  elements.seedDialog.close();
  startFocus({
    kind: "plant",
    plotId: selectedPlotId,
    cropId,
    title: reality,
    farmTitle: `种下${crop.name}`,
    message: `用 ${crop.plantMinutes} 分钟种下${crop.name}，也完成现实里的这一件事。`,
    total: crop.plantMinutes * 60
  });
}

function openCustomFocus() {
  if (state.activeFocus) {
    openFocus();
    return;
  }
  setupMode = "custom";
  selectedPlotId = null;
  selectedDuration = 30;
  elements.focusSetupDialog.querySelector(".sheet-head p").textContent = "这段时间属于你";
  elements.focusSetupDialog.querySelector(".sheet-head h2").textContent = "自定义专注";
  elements.focusSetupDialog.querySelector(".duration-field").hidden = false;
  elements.customFocusInput.value = "";
  elements.customFocusInput.placeholder = "写下现实里的一件事";
  elements.startCustomFocusButton.innerHTML = `<i data-lucide="timer"></i> 开始专注`;
  updateDurationSelection();
  elements.focusSetupDialog.showModal();
  refreshIcons();
}

function openHarvestSetup(plotId) {
  const current = plotState(plotId);
  const crop = CROPS[current.crop];
  setupMode = "harvest";
  selectedPlotId = plotId;
  selectedDuration = crop.harvestMinutes;
  elements.focusSetupDialog.querySelector(".sheet-head p").textContent = "收获也值得一段认真时间";
  elements.focusSetupDialog.querySelector(".sheet-head h2").textContent = `收获${crop.name}`;
  elements.focusSetupDialog.querySelector(".duration-field").hidden = true;
  elements.customFocusInput.value = "";
  elements.customFocusInput.placeholder = "这段时间，你还想顺便完成什么？";
  elements.startCustomFocusButton.innerHTML = `<i data-lucide="hand"></i> 开始 ${crop.harvestMinutes} 分钟收获`;
  elements.focusSetupDialog.showModal();
  refreshIcons();
}

function startSetupFocus() {
  const reality = elements.customFocusInput.value.trim();
  if (!reality) {
    showToast("请先写下一件现实里要做的事。");
    elements.customFocusInput.focus();
    return;
  }
  elements.focusSetupDialog.close();
  if (setupMode === "harvest") {
    const current = plotState(selectedPlotId);
    const crop = CROPS[current.crop];
    startFocus({
      kind: "harvest",
      plotId: selectedPlotId,
      cropId: current.crop,
      title: reality,
      farmTitle: `收获${crop.name}`,
      message: `田里的${crop.name}会陪你完成这段 ${crop.harvestMinutes} 分钟的专注。`,
      total: crop.harvestMinutes * 60
    });
    return;
  }
  startFocus({
    kind: "custom",
    title: reality,
    farmTitle: "照顾现实里的小事",
    message: "农场会安静地陪着你。今天完成一件事就很好。",
    total: selectedDuration * 60
  });
}

function startFocus(config) {
  if (state.activeFocus) {
    showToast("一次只做一件事就很好。");
    openFocus();
    return;
  }
  state.activeFocus = {
    ...config,
    remaining: config.total,
    running: false
  };
  saveState();
  render();
  openFocus();
}

function openFocus() {
  if (!state.activeFocus) return;
  const active = state.activeFocus;
  elements.focusTitle.textContent = active.title;
  elements.focusMessage.textContent = active.message;
  elements.focusObject.dataset.kind = active.kind;
  elements.focusObject.dataset.crop = active.cropId || "";
  active.running = true;
  saveState();
  updateFocusDisplay();
  elements.focusDialog.showModal();
  startFocusTimer();
}

function startFocusTimer() {
  stopFocusTimer();
  focusTimer = window.setInterval(() => {
    if (!state.activeFocus?.running || document.hidden || !elements.focusDialog.open) return;
    state.activeFocus.remaining = Math.max(0, state.activeFocus.remaining - 1);
    updateFocusDisplay();
    saveState();
    if (state.activeFocus.remaining <= 0) completeFocus();
  }, 1000);
}

function stopFocusTimer() {
  if (focusTimer) window.clearInterval(focusTimer);
  focusTimer = null;
}

function updateFocusDisplay() {
  if (!state.activeFocus) return;
  const progress = (1 - state.activeFocus.remaining / state.activeFocus.total) * 100;
  elements.focusClock.textContent = formatDuration(state.activeFocus.remaining);
  elements.focusTrack.style.width = `${Math.max(0, Math.min(100, progress))}%`;
  elements.activeFocusTime.textContent = formatDuration(state.activeFocus.remaining);
}

function requestLeaveFocus() {
  if (!state.activeFocus) return;
  state.activeFocus.running = false;
  stopFocusTimer();
  saveState();
  if (!elements.pauseDialog.open) elements.pauseDialog.showModal();
}

function leaveFocus() {
  elements.pauseDialog.close();
  elements.focusDialog.close();
  render();
  showToast("专注暂停了。成熟中的作物仍会按现实时间慢慢长大。");
}

function continueFocus() {
  elements.pauseDialog.close();
  if (!state.activeFocus) return;
  state.activeFocus.running = true;
  saveState();
  startFocusTimer();
}

function abandonFocus() {
  if (!state.activeFocus) return;
  if (state.activeFocus.kind === "plant" && state.activeFocus.cropId) {
    const seed = CROPS[state.activeFocus.cropId].seed;
    state.inventory[seed] = (state.inventory[seed] || 0) + 1;
  }
  state.activeFocus = null;
  stopFocusTimer();
  saveState();
  elements.focusDialog.close();
  render();
  showToast("这件事先放下了。用过的种子也回到了仓库。");
}

function completeFocus() {
  const active = state.activeFocus;
  if (!active) return;
  stopFocusTimer();
  const rewards = {};
  let title = "这一段时间完成了";
  let copy = "现实向前走了一点，农场也是。";

  state.completedFocus += 1;

  if (active.kind === "tutorial") {
    state.tutorialDone = true;
    Object.assign(rewards, { coins: 5, radishSeed: 1 });
    addItems(rewards);
    title = "桌面清爽了一点";
    copy = "第一块田也跟着露出了松软的泥土。现在可以选择种子了。";
    addJournal("完成了第一个 5 分钟任务，第一批小田可以使用了。");
  }

  if (active.kind === "plant") {
    const crop = CROPS[active.cropId];
    state.plots[active.plotId] = {
      status: "growing",
      crop: active.cropId,
      readyAt: Date.now() + crop.matureMs
    };
    Object.assign(rewards, { coins: 2 });
    addItems(rewards);
    title = `${crop.name}种好了`;
    copy = `接下来 ${crop.matureLabel.replace("成熟", "")}不需要保持专注。你可以种别的田，也可以离开网页。`;
    addJournal(`在一块小田里种下了${crop.name}。`);
  }

  if (active.kind === "harvest") {
    const crop = CROPS[active.cropId];
    Object.assign(rewards, crop.rewards);
    addItems(rewards);
    state.plots[active.plotId] = { status: "empty", crop: null, readyAt: null };
    title = `${crop.name}收进仓库了`;
    copy = "田地重新空了出来，下一次准备好时，还可以再种新的东西。";
    addJournal(`收获了一批${crop.name}。`);
  }

  if (active.kind === "custom") {
    const coins = Math.max(2, Math.round(active.total / 900));
    Object.assign(rewards, { coins });
    if (state.completedFocus % 3 === 0) rewards.wood = 1;
    addItems(rewards);
    title = "现实里的小事完成了";
    copy = "草地边缘也变得开阔了一点。专注会一点点拓宽这座农场。";
    addJournal(`完成了“${active.title}”。`);
  }

  state.activeFocus = null;
  saveState();
  elements.focusDialog.close();
  showCompletion(title, copy, rewards, active);
  render();
}

function showCompletion(title, copy, rewards, active) {
  elements.harvestTitle.textContent = title;
  elements.harvestCopy.textContent = copy;
  elements.harvestPreview.className = `harvest-preview ${active.cropId ? `preview-${active.cropId}` : "preview-focus"}`;
  const entries = Object.entries(rewards);
  elements.rewardList.innerHTML = entries.length
    ? entries.map(([id, amount]) => `
        <div><span><i data-lucide="${ITEMS[id].icon}"></i></span><strong>${ITEMS[id].name} ×${amount}</strong><small>${ITEMS[id].use}</small></div>
      `).join("")
    : `<div><span><i data-lucide="sprout"></i></span><strong>作物开始生长</strong><small>成熟以后会留在田里等你</small></div>`;
  elements.harvestDialog.showModal();
  refreshIcons();
}

function renderInventory() {
  elements.inventoryGrid.innerHTML = Object.entries(ITEMS).map(([id, item]) => `
    <div class="inventory-item ${(state.inventory[id] || 0) ? "" : "is-empty"}">
      <span><i data-lucide="${item.icon}"></i></span>
      <div><strong>${item.name}</strong><small>${item.use}</small></div>
      <b>×${state.inventory[id] || 0}</b>
    </div>
  `).join("");
  refreshIcons();
}

function renderBuildChoices() {
  elements.buildingChoices.innerHTML = Object.entries(BUILDINGS).map(([id, building]) => {
    const unlocked = state.completedFocus >= building.unlockAt;
    const affordable = hasCost(building.cost);
    return `
      <button class="choice-card building-choice" type="button" data-build="${id}"
        ${unlocked && affordable ? "" : "disabled"}>
        <span class="choice-icon"><i data-lucide="${building.icon}"></i></span>
        <span><strong>${building.name}</strong><small>${unlocked ? building.description : `完成 ${building.unlockAt} 次专注后解锁`}</small></span>
        <b>${itemLabel(building.cost)}</b>
      </button>
    `;
  }).join("");
  refreshIcons();
}

function beginPlacement(type) {
  const building = BUILDINGS[type];
  if (!hasCost(building.cost)) {
    showToast("仓库里的材料还不够。");
    return;
  }
  placementType = type;
  elements.buildDialog.close();
  elements.placementBar.hidden = false;
  elements.placementGhost.hidden = false;
  elements.placementGhost.className = `placement-ghost building-${type}`;
  elements.placementGhost.innerHTML = `<span class="building-art"><i data-lucide="${building.icon}"></i></span><small>${building.name}</small>`;
  elements.game.classList.add("is-placing");
  refreshIcons();
}

function cancelPlacement() {
  placementType = null;
  elements.placementBar.hidden = true;
  elements.placementGhost.hidden = true;
  elements.game.classList.remove("is-placing");
}

function worldPoint(clientX, clientY) {
  const rect = elements.viewport.getBoundingClientRect();
  return {
    x: clientX - rect.left - camera.x,
    y: clientY - rect.top - camera.y
  };
}

function validBuildingPosition(x, y) {
  const minOpenX = state.completedFocus >= 6 ? 120 : 470;
  const maxOpenX = state.completedFocus >= 10 ? WORLD_WIDTH - 180 : 1710;
  if (x < minOpenX || x > maxOpenX || y < 260 || y > WORLD_HEIGHT - 180) return false;
  if (x < 120 || x > WORLD_WIDTH - 180 || y < 120 || y > WORLD_HEIGHT - 180) return false;
  if (x > 1280 && x < 1830 && y > 80 && y < 520) return false;
  if (PLOTS.some((plot) => Math.hypot(plot.x - x, plot.y - y) < 180)) return false;
  if (state.buildings.some((building) => Math.hypot(building.x - x, building.y - y) < 170)) return false;
  return true;
}

function placeBuilding(clientX, clientY) {
  if (!placementType) return;
  const point = worldPoint(clientX, clientY);
  if (!validBuildingPosition(point.x, point.y)) {
    const atClosedEdge = (state.completedFocus < 6 && point.x < 470)
      || (state.completedFocus < 10 && point.x > 1710);
    showToast(atClosedEdge
      ? "这片草地边缘还没有开垦，完成更多专注后再来吧。"
      : "这里离田地或小屋太近了，换一块空草地吧。");
    return;
  }
  const definition = BUILDINGS[placementType];
  spend(definition.cost);
  state.buildings.push({
    id: `${placementType}-${Date.now()}`,
    type: placementType,
    x: Math.round(point.x),
    y: Math.round(point.y)
  });
  addJournal(`在草地上建起了${definition.name}。`);
  saveState();
  cancelPlacement();
  render();
  showToast(`${definition.name}已经放在这里了。`);
}

function renderJournal() {
  const growing = Object.values(state.plots).filter((plot) => plot.status === "growing").length;
  const ready = Object.values(state.plots).filter((plot) => plot.status === "ready").length;
  elements.journalSummary.innerHTML = `
    <div><strong>${state.completedFocus}</strong><span>完成专注</span></div>
    <div><strong>${unlockedPlots().length}</strong><span>可用小田</span></div>
    <div><strong>${growing}</strong><span>正在生长</span></div>
    <div><strong>${ready}</strong><span>等待收获</span></div>
  `;
  elements.journalList.innerHTML = state.journal.slice(0, 12).map((entry) => `
    <p><span>${new Date(entry.at).toLocaleDateString("zh-CN", { month: "long", day: "numeric" })}</span>${entry.text}</p>
  `).join("");
}

function addJournal(text) {
  state.journal.unshift({ at: Date.now(), text });
  state.journal = state.journal.slice(0, 30);
}

function updateDurationSelection() {
  $$("#durationOptions button").forEach((button) => {
    button.classList.toggle("is-selected", Number(button.dataset.minutes) === selectedDuration);
  });
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 3000);
}

elements.viewport.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  pointer = {
    id: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    cameraX: camera.x,
    cameraY: camera.y,
    moved: false
  };
  elements.viewport.setPointerCapture(event.pointerId);
  elements.viewport.classList.add("is-dragging");
});

elements.viewport.addEventListener("pointermove", (event) => {
  if (placementType) {
    const point = worldPoint(event.clientX, event.clientY);
    elements.placementGhost.style.left = `${point.x}px`;
    elements.placementGhost.style.top = `${point.y}px`;
    elements.placementGhost.classList.toggle("is-invalid", !validBuildingPosition(point.x, point.y));
  }
  if (!pointer || pointer.id !== event.pointerId) return;
  const dx = event.clientX - pointer.startX;
  const dy = event.clientY - pointer.startY;
  if (Math.hypot(dx, dy) > 6) pointer.moved = true;
  camera.x = pointer.cameraX + dx;
  camera.y = pointer.cameraY + dy;
  clampCamera();
  applyCamera();
});

elements.viewport.addEventListener("pointerup", (event) => {
  if (pointer?.id === event.pointerId) {
    const moved = pointer.moved;
    pointer = null;
    elements.viewport.classList.remove("is-dragging");
    saveState();
    elements.panHint.classList.add("is-hidden");
    if (placementType && !moved) placeBuilding(event.clientX, event.clientY);
  }
});

elements.viewport.addEventListener("pointercancel", () => {
  pointer = null;
  elements.viewport.classList.remove("is-dragging");
});

document.addEventListener("click", (event) => {
  const plot = event.target.closest("[data-plot]");
  if (plot) handlePlot(plot.dataset.plot);

  const crop = event.target.closest("[data-crop]");
  if (crop) chooseCrop(crop.dataset.crop);

  const building = event.target.closest("[data-build]");
  if (building) beginPlacement(building.dataset.build);

  const placedBuilding = event.target.closest("[data-building-id]");
  if (placedBuilding) {
    const current = state.buildings.find((entry) => entry.id === placedBuilding.dataset.buildingId);
    if (current) showToast(`${BUILDINGS[current.type].name}：${BUILDINGS[current.type].description}。`);
  }

  const duration = event.target.closest("[data-minutes]");
  if (duration) {
    selectedDuration = Number(duration.dataset.minutes);
    updateDurationSelection();
  }

  const dock = event.target.closest("[data-dock]");
  if (dock?.dataset.dock === "seeds") {
    const empty = unlockedPlots().find((entry) => plotState(entry.id).status === "empty");
    if (empty) openSeedDialog(empty.id);
    else showToast("当前没有空田。成熟以后再来收获吧。");
  }
  if (dock?.dataset.dock === "inventory") {
    renderInventory();
    elements.inventoryDialog.showModal();
  }
  if (dock?.dataset.dock === "build") {
    renderBuildChoices();
    elements.buildDialog.showModal();
  }
});

$("#focusButton").addEventListener("click", openCustomFocus);
$("#taskButton").addEventListener("click", () => {
  renderJournal();
  elements.journalDialog.showModal();
});
$("#openProgressButton").addEventListener("click", () => {
  renderJournal();
  elements.journalDialog.showModal();
});
$("#settingsButton").addEventListener("click", () => elements.settingsDialog.showModal());
$("#hideQuestButton").addEventListener("click", () => elements.questNote.classList.add("is-hidden"));
elements.activeFocusChip.addEventListener("click", openFocus);
$("#startCustomFocusButton").addEventListener("click", startSetupFocus);
$("#leaveFocusButton").addEventListener("click", requestLeaveFocus);
elements.focusDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  requestLeaveFocus();
});
$("#confirmLeaveButton").addEventListener("click", leaveFocus);
elements.pauseDialog.addEventListener("close", () => {
  if (elements.pauseDialog.returnValue === "stay") continueFocus();
});
$("#abandonFocusButton").addEventListener("click", abandonFocus);
$("#cancelPlacementButton").addEventListener("click", cancelPlacement);
$("#homeMarker").addEventListener("click", () => showToast("窗台边还亮着一盏小灯。这里永远欢迎你回来。"));
$("#resetButton").addEventListener("click", () => {
  if (!window.confirm("重新开始后，这个浏览器里的农场进度会被清空。确定吗？")) return;
  state = structuredClone(defaultState);
  camera = { x: 0, y: 0 };
  saveState();
  elements.settingsDialog.close();
  initializeCamera();
  render();
  showToast("一片新的草地准备好了。");
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.activeFocus?.running) {
    state.activeFocus.running = false;
    stopFocusTimer();
    saveState();
  } else if (!document.hidden && state.activeFocus && elements.focusDialog.open && !elements.pauseDialog.open) {
    elements.pauseDialog.showModal();
  }
});

window.addEventListener("resize", () => {
  clampCamera();
  applyCamera();
});

window.addEventListener("beforeunload", () => {
  if (state.activeFocus) state.activeFocus.running = false;
  saveState();
});

if (state.activeFocus) state.activeFocus.running = false;
updateMaturePlots();
initializeCamera();
render();
worldTimer = window.setInterval(() => {
  const changed = updateMaturePlots();
  renderPlots();
  renderQuest();
  renderActiveFocus();
  if (changed) showToast("田里有作物成熟了。");
  refreshIcons();
}, 1000);
