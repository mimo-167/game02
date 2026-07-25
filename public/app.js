const STORAGE_KEY = "slow-farm-save-v4";

const ITEMS = {
  coins: { name: "金币", icon: "circle-dollar-sign", use: "购买种子和交换物资" },
  seed: { name: "普通种子", icon: "bean", use: "种植新的作物" },
  wood: { name: "木材", icon: "trees", use: "修理小屋与建设工坊" },
  tomato: { name: "番茄", icon: "apple", use: "烹饪、交易和居民请求" },
  flower: { name: "风铃花", icon: "flower-2", use: "装饰农场或赠送朋友" },
  ore: { name: "矿石", icon: "gem", use: "打造工具与升级设施" },
  chestnut: { name: "栗子", icon: "nut", use: "烘焙栗子蛋糕" },
  cake: { name: "栗子蛋糕", icon: "cake-slice", use: "推进小狐狸的故事" },
  map: { name: "地图碎片", icon: "map", use: "解锁远方的新区域" },
  furniture: { name: "异域家具", icon: "armchair", use: "装饰小屋" }
};

const TASKS = {
  field: {
    title: "开垦第一块田",
    mapTitle: "小田正在松土",
    description: "把草根轻轻翻开，让第一块土地准备好迎接种子。",
    guide: "泥土正在变得松软。你也可以去完成手边那件小事。",
    minutes: 30,
    demoSeconds: 30,
    icon: "shovel",
    visual: "field",
    once: true,
    unlockAt: 0,
    requires: [],
    cost: {},
    rewards: { seed: 1, coins: 2 },
    harvestTitle: "第一块田准备好了",
    harvestCopy: "泥土松松的，闻起来有一点温暖。这里可以种下新的东西了。"
  },
  tomato: {
    title: "种下一株番茄",
    mapTitle: "番茄苗正在长大",
    description: "给小苗浇水，留一段安静的时间让它扎根。",
    guide: "小叶片正慢慢舒展开。今天只做一件事也很好。",
    minutes: 30,
    demoSeconds: 35,
    icon: "sprout",
    visual: "plant",
    once: false,
    unlockAt: 1,
    requires: ["field"],
    cost: { seed: 1 },
    rewards: { tomato: 3, seed: 1 },
    bonus: [{ item: "flower", chance: 0.35, amount: 1 }],
    harvestTitle: "番茄红了",
    harvestCopy: "叶子上还挂着一点水光。收下的番茄可以烹饪，也可以留给朋友。"
  },
  cabin: {
    title: "修好小木屋门口",
    mapTitle: "木屋正在被修好",
    description: "换掉松动的木板，再为门前留一盏温暖的小灯。",
    guide: "木槌轻轻落下。你也可以慢慢整理自己的小角落。",
    minutes: 45,
    demoSeconds: 45,
    icon: "hammer",
    visual: "cabin",
    once: true,
    unlockAt: 2,
    requires: ["field"],
    cost: { wood: 2 },
    rewards: { coins: 5 },
    harvestTitle: "门口的灯亮起来了",
    harvestCopy: "旧木板有了新的颜色。以后回到这里，会先看到一盏小灯。"
  },
  orchard: {
    title: "照顾果树园",
    mapTitle: "果树正在抽出新芽",
    description: "松土、浇水，再等等枝头长出一批香甜的栗子。",
    guide: "树冠被风吹得轻轻晃动。等待的时候，去喝一杯水吧。",
    minutes: 60,
    demoSeconds: 55,
    icon: "tree-deciduous",
    visual: "orchard",
    once: false,
    unlockAt: 3,
    requires: [],
    cost: {},
    rewards: { chestnut: 2, wood: 1 },
    bonus: [{ item: "flower", chance: 0.25, amount: 1 }],
    harvestTitle: "枝头有了新收获",
    harvestCopy: "几颗栗子落进草地。它们可以留给即将到来的新朋友。"
  },
  fox: {
    title: "帮小狐狸采栗子",
    mapTitle: "栗子篮正在装满",
    description: "小狐狸想做一块栗子蛋糕。帮它准备一篮新鲜栗子吧。",
    guide: "小狐狸正在整理烤盘。你的现实生活也可以慢慢整理。",
    minutes: 60,
    demoSeconds: 60,
    icon: "heart-handshake",
    visual: "fox",
    once: false,
    unlockAt: 5,
    requires: [],
    cost: {},
    rewards: { cake: 1, coins: 3 },
    harvestTitle: "蛋糕烤好了",
    harvestCopy: "“谢谢你！第一块给你。” 小狐狸把还温热的蛋糕递了过来。"
  },
  mine: {
    title: "挖掘浅层矿石",
    mapTitle: "矿灯在洞口微微发亮",
    description: "沿着浅浅的矿脉找一找，也许石头下面藏着一点闪光。",
    guide: "矿车慢慢向前。先去完成现实里的那件事吧。",
    minutes: 45,
    demoSeconds: 50,
    icon: "pickaxe",
    visual: "mine",
    once: false,
    unlockAt: 8,
    requires: [],
    cost: {},
    rewards: { ore: 2 },
    bonus: [{ item: "coins", chance: 0.4, amount: 4 }],
    harvestTitle: "石头下面有一点闪光",
    harvestCopy: "这些矿石可以留下来，等铁匠铺建好后做成真正有用的工具。"
  },
  bakery: {
    title: "烘焙栗子蛋糕",
    mapTitle: "炉火正慢慢暖起来",
    description: "把栗子送进烘焙坊，等香气从烟囱里飘出来。",
    guide: "炉火很稳，你也可以慢慢来。",
    minutes: 60,
    demoSeconds: 60,
    icon: "croissant",
    visual: "bakery",
    once: false,
    unlockAt: 10,
    requires: [],
    cost: { chestnut: 2, wood: 1 },
    rewards: { cake: 2, coins: 4 },
    harvestTitle: "栗子蛋糕出炉了",
    harvestCopy: "烤得恰到好处。蛋糕可以送给朋友，也可以带去商队交换。"
  },
  caravan: {
    title: "把包裹交给远方商队",
    mapTitle: "商队沿着小路出发了",
    description: "商队会带着农场的礼物去远方，回来时也许会有新的消息。",
    guide: "车轮慢慢走远。现实里，你也继续过自己的生活。",
    minutes: 180,
    demoSeconds: 75,
    icon: "caravan",
    visual: "caravan",
    once: false,
    unlockAt: 8,
    requires: [],
    cost: { tomato: 3 },
    rewards: { coins: 8 },
    bonus: [
      { item: "map", chance: 0.45, amount: 1 },
      { item: "furniture", chance: 0.25, amount: 1 },
      { item: "seed", chance: 0.65, amount: 2 }
    ],
    harvestTitle: "商队从远方回来了",
    harvestCopy: "车轮停在路口。木箱里有一些在这片草原上从未见过的东西。"
  }
};

const defaultState = {
  version: 4,
  demoMode: true,
  completed: 0,
  completedTasks: {},
  inventory: { coins: 20, seed: 2, wood: 3 },
  activeTask: null,
  history: [],
  foxFriend: false,
  foxAffinity: 0,
  sound: false,
  lastVisit: Date.now()
};

let state = loadState();
let selectedTaskId = null;
let timerId = null;
let toastId = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const elements = {
  actionList: $("#actionList"),
  resourceGrid: $("#resourceGrid"),
  focusCount: $("#focusCount"),
  stageLabel: $("#stageLabel"),
  stageProgress: $("#stageProgress"),
  nextUnlock: $("#nextUnlock"),
  activeCard: $("#activeCard"),
  activeTaskName: $("#activeTaskName"),
  activeTaskTime: $("#activeTaskTime"),
  residentList: $("#residentList"),
  residentCount: $("#residentCount"),
  storyCopy: $("#storyCopy"),
  storyDate: $("#storyDate"),
  mapTip: $("#mapTip"),
  taskDialog: $("#taskDialog"),
  taskTitle: $("#taskTitle"),
  taskDescription: $("#taskDescription"),
  taskDuration: $("#taskDuration"),
  taskRewards: $("#taskRewards"),
  taskCost: $("#taskCost"),
  taskIllustration: $("#taskIllustration"),
  realityInput: $("#realityInput"),
  focusDialog: $("#focusDialog"),
  focusTitle: $("#focusTitle"),
  focusReality: $("#focusReality"),
  timer: $("#timer"),
  focusProgress: $("#focusProgress"),
  focusGuide: $("#focusGuide"),
  focusLand: $("#focusLand"),
  pauseDialog: $("#pauseDialog"),
  harvestDialog: $("#harvestDialog"),
  harvestTitle: $("#harvestTitle"),
  harvestCopy: $("#harvestCopy"),
  harvestList: $("#harvestList"),
  unlockNote: $("#unlockNote"),
  drawerDialog: $("#drawerDialog"),
  drawerKicker: $("#drawerKicker"),
  drawerTitle: $("#drawerTitle"),
  drawerContent: $("#drawerContent"),
  settingsDialog: $("#settingsDialog"),
  demoToggle: $("#demoToggle"),
  toast: $("#toast")
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.version === 4) {
      return {
        ...structuredClone(defaultState),
        ...saved,
        inventory: { ...defaultState.inventory, ...saved.inventory },
        completedTasks: { ...saved.completedTasks }
      };
    }
  } catch (error) {
    console.warn("无法读取本地存档，将使用新农场。", error);
  }
  return structuredClone(defaultState);
}

function saveState() {
  state.lastVisit = Date.now();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function taskUnlocked(id) {
  const task = TASKS[id];
  return state.completed >= task.unlockAt && task.requires.every((required) => state.completedTasks[required]);
}

function taskAvailable(id) {
  const task = TASKS[id];
  if (!taskUnlocked(id)) return false;
  if (task.once && state.completedTasks[id]) return false;
  return true;
}

function hasCost(cost) {
  return Object.entries(cost).every(([item, amount]) => (state.inventory[item] || 0) >= amount);
}

function formatClock(seconds) {
  const safe = Math.max(0, Math.ceil(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours) return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function durationLabel(task) {
  return state.demoMode ? `演示 ${task.demoSeconds} 秒` : `${task.minutes} 分钟`;
}

function itemListLabel(items) {
  const entries = Object.entries(items);
  if (!entries.length) return "不消耗物品";
  return entries.map(([id, amount]) => `${ITEMS[id].name} ×${amount}`).join("、");
}

function nextUnlockData() {
  const steps = [
    { at: 1, label: "第一株番茄" },
    { at: 2, label: "修理小木屋" },
    { at: 3, label: "果树园" },
    { at: 5, label: "小狐狸来访" },
    { at: 8, label: "矿洞与远方商队" },
    { at: 10, label: "烘焙坊" }
  ];
  return steps.find((step) => step.at > state.completed) || null;
}

function currentStage() {
  if (state.completed >= 10) return { name: "炊烟升起", start: 10, end: 14 };
  if (state.completed >= 8) return { name: "通往远方", start: 8, end: 10 };
  if (state.completed >= 5) return { name: "新朋友", start: 5, end: 8 };
  if (state.completed >= 3) return { name: "枝叶初生", start: 3, end: 5 };
  return { name: "初来乍到", start: 0, end: 3 };
}

function availableTaskIds() {
  const priority = ["field", "tomato", "cabin", "orchard", "fox", "mine", "bakery", "caravan"];
  return priority.filter(taskAvailable).slice(0, 3);
}

function render() {
  renderActions();
  renderResources();
  renderProgress();
  renderActiveTask();
  renderResidents();
  renderStory();
  renderMap();
  elements.demoToggle.checked = state.demoMode;
  $("#soundButton").innerHTML = `<i data-lucide="${state.sound ? "volume-2" : "volume-x"}"></i>`;
  refreshIcons();
}

function renderActions() {
  const ids = availableTaskIds();
  elements.actionList.innerHTML = ids.map((id) => {
    const task = TASKS[id];
    const affordable = hasCost(task.cost);
    const blocked = Boolean(state.activeTask) || !affordable;
    const costText = Object.keys(task.cost).length ? `消耗 ${itemListLabel(task.cost)}` : "无需消耗";
    return `
      <button class="action-row" type="button" data-start="${id}" ${blocked ? "disabled" : ""}>
        <span class="action-icon"><i data-lucide="${task.icon}"></i></span>
        <span class="action-copy">
          <strong>${task.title}</strong>
          <small>${durationLabel(task)} · ${costText}</small>
        </span>
        <i class="action-arrow" data-lucide="${state.activeTask ? "lock" : "chevron-right"}"></i>
      </button>
    `;
  }).join("");
}

function renderResources() {
  const visible = ["coins", "seed", "wood", "tomato", "flower", "ore"]
    .filter((id) => (state.inventory[id] || 0) > 0 || ["coins", "seed", "wood"].includes(id))
    .slice(0, 6);
  elements.resourceGrid.innerHTML = visible.map((id) => `
    <div class="resource-item" title="${ITEMS[id].use}">
      <span><i data-lucide="${ITEMS[id].icon}"></i></span>
      <div><strong>${state.inventory[id] || 0}</strong><small>${ITEMS[id].name}</small></div>
    </div>
  `).join("");
}

function renderProgress() {
  const stage = currentStage();
  const span = stage.end - stage.start;
  const progress = Math.min(100, ((state.completed - stage.start) / span) * 100);
  const next = nextUnlockData();
  elements.focusCount.textContent = `完成 ${state.completed} 次专注`;
  elements.stageLabel.textContent = stage.name;
  elements.stageProgress.style.width = `${progress}%`;
  elements.nextUnlock.textContent = next
    ? `再完成 ${next.at - state.completed} 次专注，就能解锁${next.label}。`
    : "这片农场已经有了生活的模样。";
}

function renderActiveTask() {
  if (!state.activeTask) {
    elements.activeCard.hidden = true;
    return;
  }
  const task = TASKS[state.activeTask.id];
  elements.activeCard.hidden = false;
  elements.activeTaskName.textContent = task.mapTitle;
  elements.activeTaskTime.textContent = `还剩 ${formatClock(state.activeTask.remaining)}`;
}

function renderResidents() {
  if (state.completed < 5) {
    elements.residentCount.textContent = "0 / 1";
    elements.residentList.innerHTML = `
      <div class="resident-empty">
        <i data-lucide="mail"></i>
        <p>草地安静下来以后，也许会有朋友循着灯光来访。</p>
      </div>
    `;
    return;
  }
  state.foxFriend = true;
  elements.residentCount.textContent = "1 / 1";
  elements.residentList.innerHTML = `
    <button class="resident-row" type="button" data-start="fox" ${state.activeTask ? "disabled" : ""}>
      <span class="fox-avatar" aria-hidden="true">狐</span>
      <span><strong>栗栗</strong><small>${state.foxAffinity ? "蛋糕的香气留在了小屋里" : "想做一块栗子蛋糕"}</small></span>
      <i data-lucide="chevron-right"></i>
    </button>
  `;
}

function renderStory() {
  const stories = [
    [10, "烘焙坊的烟囱冒出第一缕白烟。这里已经像一个真正的小村庄了。"],
    [8, "远方的道路打开了。商队说，它会把这片草地的故事带到更远的地方。"],
    [5, "栗栗站在门口，小声问：这里好美，我可以一起住在这里吗？"],
    [3, "果树园里长出了新叶。风穿过树冠时，像有人轻轻翻动书页。"],
    [1, "第一块泥土已经松开了。现在，可以种下真正的番茄苗了。"],
    [0, "先开垦一块小田吧。土地会记得你为生活认真花过的时间。"]
  ];
  elements.storyCopy.textContent = stories.find(([at]) => state.completed >= at)[1];
  elements.storyDate.textContent = state.completed < 3 ? "第一天" : `第 ${state.completed + 1} 个小日子`;
}

function renderMap() {
  $$(".hotspot").forEach((button) => {
    const isFieldSpot = button.classList.contains("field-spot");
    const id = isFieldSpot ? (state.completedTasks.field ? "tomato" : "field") : button.dataset.task;
    if (isFieldSpot) {
      button.dataset.task = state.completedTasks.field ? "tomato" : "field";
      button.setAttribute("aria-label", state.completedTasks.field ? "种植番茄" : "第一块田");
      button.querySelector(".spot-label").textContent = state.completedTasks.field ? "番茄田" : "第一块田";
    }
    const unlocked = taskUnlocked(id);
    const available = taskAvailable(id);
    button.classList.toggle("is-locked", !unlocked);
    button.classList.toggle("is-complete", Boolean(TASKS[id]?.once && state.completedTasks[id]));
    button.disabled = !available || Boolean(state.activeTask);
  });
  elements.mapTip.classList.toggle("is-hidden", state.completed > 0);
}

function openTask(id) {
  if (!TASKS[id]) return;
  if (state.activeTask) {
    showToast("现在先照顾正在进行的这件事吧。");
    return;
  }
  if (!taskUnlocked(id)) {
    const remaining = Math.max(1, TASKS[id].unlockAt - state.completed);
    showToast(`这里还在安静地等待。再完成 ${remaining} 次专注就会开放。`);
    return;
  }
  if (!taskAvailable(id)) {
    showToast("这件事已经完成啦。");
    return;
  }
  const task = TASKS[id];
  selectedTaskId = id;
  elements.taskTitle.textContent = task.title;
  elements.taskDescription.textContent = task.description;
  elements.taskDuration.textContent = durationLabel(task);
  elements.taskRewards.textContent = itemListLabel(task.rewards);
  elements.taskCost.textContent = Object.keys(task.cost).length
    ? `需要：${itemListLabel(task.cost)}`
    : "不需要消耗物品";
  elements.taskCost.classList.toggle("is-missing", !hasCost(task.cost));
  elements.taskIllustration.dataset.visual = task.visual;
  elements.realityInput.value = "";
  elements.taskDialog.showModal();
  refreshIcons();
}

function startTask() {
  const task = TASKS[selectedTaskId];
  if (!task || state.activeTask) return;
  if (!hasCost(task.cost)) {
    showToast(`背包里的材料还不够：${itemListLabel(task.cost)}`);
    return;
  }
  Object.entries(task.cost).forEach(([item, amount]) => {
    state.inventory[item] -= amount;
  });
  const total = state.demoMode ? task.demoSeconds : task.minutes * 60;
  state.activeTask = {
    id: selectedTaskId,
    total,
    remaining: total,
    reality: elements.realityInput.value.trim(),
    running: false
  };
  saveState();
  elements.taskDialog.close();
  openFocus();
  render();
}

function openFocus() {
  if (!state.activeTask) return;
  const task = TASKS[state.activeTask.id];
  elements.focusTitle.textContent = task.mapTitle;
  elements.focusGuide.textContent = task.guide;
  elements.focusReality.textContent = state.activeTask.reality
    ? `现实里的小目标：${state.activeTask.reality}`
    : "把手机放在一旁，去照顾现实里的自己。";
  elements.focusLand.dataset.visual = task.visual;
  state.activeTask.running = true;
  saveState();
  updateTimerDisplay();
  elements.focusDialog.showModal();
  startTimer();
}

function startTimer() {
  stopTimer();
  timerId = window.setInterval(() => {
    if (!state.activeTask?.running || document.hidden || !elements.focusDialog.open) return;
    state.activeTask.remaining = Math.max(0, state.activeTask.remaining - 1);
    updateTimerDisplay();
    saveState();
    if (state.activeTask.remaining <= 0) completeTask();
  }, 1000);
}

function stopTimer() {
  if (timerId) window.clearInterval(timerId);
  timerId = null;
}

function updateTimerDisplay() {
  if (!state.activeTask) return;
  const progress = 100 * (1 - state.activeTask.remaining / state.activeTask.total);
  elements.timer.textContent = formatClock(state.activeTask.remaining);
  elements.focusProgress.style.width = `${Math.max(0, Math.min(100, progress))}%`;
  elements.activeTaskTime.textContent = `还剩 ${formatClock(state.activeTask.remaining)}`;
}

function requestLeaveFocus() {
  if (!state.activeTask) return;
  state.activeTask.running = false;
  saveState();
  stopTimer();
  elements.pauseDialog.showModal();
}

function leaveFocus() {
  elements.pauseDialog.close();
  elements.focusDialog.close();
  render();
  showToast("世界暂停了。它会在这里等你回来。");
}

function continueFocus() {
  elements.pauseDialog.close();
  if (!state.activeTask) return;
  state.activeTask.running = true;
  saveState();
  startTimer();
}

function completeTask() {
  stopTimer();
  const active = state.activeTask;
  if (!active) return;
  const task = TASKS[active.id];
  const before = state.completed;
  const rewards = { ...task.rewards };
  (task.bonus || []).forEach((bonus) => {
    if (Math.random() < bonus.chance) {
      rewards[bonus.item] = (rewards[bonus.item] || 0) + bonus.amount;
    }
  });
  Object.entries(rewards).forEach(([item, amount]) => {
    state.inventory[item] = (state.inventory[item] || 0) + amount;
  });
  state.completed += 1;
  state.completedTasks[active.id] = (state.completedTasks[active.id] || 0) + 1;
  if (active.id === "fox") state.foxAffinity += 1;
  state.history.unshift({ id: active.id, rewards, at: Date.now() });
  state.history = state.history.slice(0, 20);
  state.activeTask = null;
  saveState();
  elements.focusDialog.close();
  showHarvest(task, rewards, before);
  render();
}

function showHarvest(task, rewards, beforeCount) {
  elements.harvestTitle.textContent = task.harvestTitle;
  elements.harvestCopy.textContent = task.harvestCopy;
  elements.harvestList.innerHTML = Object.entries(rewards).map(([id, amount]) => `
    <div class="harvest-item">
      <span><i data-lucide="${ITEMS[id].icon}"></i></span>
      <div><strong>${ITEMS[id].name} ×${amount}</strong><small>${ITEMS[id].use}</small></div>
    </div>
  `).join("");
  const unlocks = [
    [1, "现在可以种下第一株番茄了。"],
    [2, "旧木屋的门口可以开始修理了。"],
    [3, "果树园向你开放了。"],
    [5, "一位叫栗栗的小狐狸来到了农场。"],
    [8, "矿洞和远方道路开放了。"],
    [10, "烘焙坊的炉火点起来了。"]
  ].filter(([at]) => beforeCount < at && state.completed >= at);
  elements.unlockNote.hidden = !unlocks.length;
  elements.unlockNote.innerHTML = unlocks.length
    ? `<i data-lucide="sparkles"></i><span><strong>新的变化</strong>${unlocks.map(([, text]) => text).join(" ")}</span>`
    : "";
  elements.harvestDialog.showModal();
  refreshIcons();
}

function openDrawer(view) {
  const configs = {
    bag: ["收下的每样东西都有用途", "小背包", inventoryMarkup()],
    build: ["这片土地会慢慢长大", "建设进度", buildingMarkup()],
    friends: ["没有催促，只有来信", "来访的朋友", friendsMarkup()]
  };
  if (view === "farm") return;
  const [kicker, title, content] = configs[view];
  elements.drawerKicker.textContent = kicker;
  elements.drawerTitle.textContent = title;
  elements.drawerContent.innerHTML = content;
  elements.drawerDialog.showModal();
  refreshIcons();
}

function inventoryMarkup() {
  return `<div class="full-inventory">${Object.entries(ITEMS).map(([id, item]) => `
    <div class="inventory-row ${(state.inventory[id] || 0) === 0 ? "is-empty" : ""}">
      <span><i data-lucide="${item.icon}"></i></span>
      <div><strong>${item.name}</strong><small>${item.use}</small></div>
      <b>×${state.inventory[id] || 0}</b>
    </div>
  `).join("")}</div>`;
}

function buildingMarkup() {
  const buildings = [
    ["第一块田", "field", 0, "种植基础作物"],
    ["温暖小屋", "cabin", 2, "为居民提供住处"],
    ["果树园", "orchard", 3, "收获栗子与木材"],
    ["浅层矿洞", "mine", 8, "获得打造工具的矿石"],
    ["烘焙坊", "bakery", 10, "把收获做成蛋糕"]
  ];
  return `<div class="building-list">${buildings.map(([name, id, at, copy]) => {
    const unlocked = state.completed >= at;
    const complete = TASKS[id]?.once ? Boolean(state.completedTasks[id]) : unlocked;
    return `
      <div class="building-row ${unlocked ? "" : "is-locked"}">
        <span><i data-lucide="${complete ? "check" : "lock-keyhole"}"></i></span>
        <div><strong>${name}</strong><small>${unlocked ? copy : `完成 ${at} 次专注后出现`}</small></div>
      </div>
    `;
  }).join("")}</div>`;
}

function friendsMarkup() {
  if (state.completed < 5) {
    return `<div class="empty-drawer"><i data-lucide="mail-open"></i><p>暂时还没有来信。把农场慢慢照顾好，自然会有人找到这里。</p></div>`;
  }
  return `
    <div class="friend-letter">
      <span class="fox-avatar large">狐</span>
      <p>“这里好美。我可以一起住在这里吗？”</p>
      <strong>栗栗 · 烘焙爱好者</strong>
      <small>你们一起完成了 ${state.foxAffinity} 次栗子蛋糕请求。</small>
    </div>
  `;
}

function abandonTask() {
  if (!state.activeTask) return;
  const task = TASKS[state.activeTask.id];
  Object.entries(task.cost).forEach(([item, amount]) => {
    state.inventory[item] = (state.inventory[item] || 0) + amount;
  });
  state.activeTask = null;
  stopTimer();
  saveState();
  elements.focusDialog.close();
  render();
  showToast("这件事先放下了，使用过的材料也回到了背包。");
}

function showToast(message) {
  window.clearTimeout(toastId);
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  toastId = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 3000);
}

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons({ attrs: { "stroke-width": 1.8 } });
}

document.addEventListener("click", (event) => {
  const startButton = event.target.closest("[data-start]");
  if (startButton) openTask(startButton.dataset.start);

  const hotspot = event.target.closest(".hotspot");
  if (hotspot) openTask(hotspot.dataset.task);

  const navButton = event.target.closest("[data-view]");
  if (navButton) openDrawer(navButton.dataset.view);
});

$("#startTaskButton").addEventListener("click", startTask);
$("#resumeButton").addEventListener("click", openFocus);
$("#activeCard").addEventListener("click", (event) => {
  if (!event.target.closest("button")) openFocus();
});
$("#leaveFocusButton").addEventListener("click", requestLeaveFocus);
elements.focusDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  requestLeaveFocus();
});
$("#confirmLeaveButton").addEventListener("click", leaveFocus);
elements.pauseDialog.addEventListener("close", () => {
  if (elements.pauseDialog.returnValue === "stay") continueFocus();
});
$("#abandonButton").addEventListener("click", abandonTask);
$("#openInventoryButton").addEventListener("click", () => openDrawer("bag"));
$("#settingsButton").addEventListener("click", () => elements.settingsDialog.showModal());
$("#soundButton").addEventListener("click", () => {
  state.sound = !state.sound;
  saveState();
  render();
  showToast(state.sound ? "环境音已打开。" : "环境音已关闭。");
});
elements.demoToggle.addEventListener("change", () => {
  if (state.activeTask) {
    elements.demoToggle.checked = state.demoMode;
    showToast("完成当前等待后，再切换时长模式吧。");
    return;
  }
  state.demoMode = elements.demoToggle.checked;
  saveState();
  render();
});
$("#resetButton").addEventListener("click", () => {
  if (!window.confirm("重新开始后，本地农场进度会被清空。确定吗？")) return;
  state = structuredClone(defaultState);
  saveState();
  elements.settingsDialog.close();
  render();
  showToast("新的草地准备好了。");
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.activeTask?.running) {
    state.activeTask.running = false;
    saveState();
    stopTimer();
  } else if (!document.hidden && state.activeTask && elements.focusDialog.open && !elements.pauseDialog.open) {
    elements.pauseDialog.showModal();
  }
});

window.addEventListener("beforeunload", () => {
  if (state.activeTask) state.activeTask.running = false;
  saveState();
});

if (state.activeTask) state.activeTask.running = false;
saveState();
render();
