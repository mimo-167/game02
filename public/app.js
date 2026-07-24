const STORAGE_KEY = "tomato-farm-web-v1";
const DEMO_MINUTE_MS = 1000;

const items = {
  coins: { name: "金币", use: "用于建设与交易" },
  seed: { name: "普通种子", use: "继续种植作物" },
  tomato: { name: "番茄", use: "售卖、烹饪或完成居民请求" },
  wood: { name: "木材", use: "修理小屋和建设工坊" },
  flower: { name: "稀有花", use: "装饰农场或赠送居民" },
  ore: { name: "矿石", use: "打造工具和升级设施" },
  chestnut: { name: "栗子", use: "制作栗子蛋糕" },
  cake: { name: "栗子蛋糕", use: "提升居民好感并推进剧情" },
  map: { name: "地图碎片", use: "解锁远方区域" },
  furniture: { name: "异域家具", use: "装饰小屋和农场" }
};

const actions = {
  field: {
    title: "开垦第一块田",
    minutes: 30,
    demoSeconds: 24,
    description: "把草地整理成可以种植的小田。",
    hint: "还要一会儿，泥土正在变松。等待的时候顺便做点什么吧。",
    rewards: [{ key: "seed", amount: 1 }, { key: "wood", amount: 1 }],
    unlockAt: 0
  },
  tomato: {
    title: "种下番茄",
    minutes: 30,
    demoSeconds: 30,
    description: "小苗会慢慢长出果实，也可能带来一点惊喜。",
    hint: "小苗正在轻轻摇晃。你可以去完成现实里的那件事。",
    rewards: [{ key: "tomato", amount: 3 }, { key: "seed", amount: 1 }],
    random: [{ key: "flower", amount: 1, chance: 0.35 }],
    unlockAt: 1
  },
  cabin: {
    title: "修理小木屋门口",
    minutes: 45,
    demoSeconds: 36,
    description: "用木材把小屋修得更暖一点。",
    hint: "木槌轻轻敲着，小屋会在这里等你回来。",
    cost: [{ key: "wood", amount: 2 }],
    rewards: [{ key: "coins", amount: 5 }],
    unlockAt: 0
  },
  fox: {
    title: "帮小狐狸采栗子",
    minutes: 60,
    demoSeconds: 45,
    description: "小狐狸想做栗子蛋糕，但栗子用完了。",
    hint: "栗子藏在树叶间。今天只做一件事也很好。",
    rewards: [{ key: "chestnut", amount: 2 }, { key: "cake", amount: 1 }],
    unlockAt: 5
  },
  mine: {
    title: "开发浅层矿场",
    minutes: 45,
    demoSeconds: 36,
    description: "矿洞里有些闪光的石头，可以用于升级设施。",
    hint: "石头下面好像有一点闪光。先去忙现实里的小事吧。",
    rewards: [{ key: "ore", amount: 2 }],
    random: [{ key: "flower", amount: 1, chance: 0.2 }],
    unlockAt: 8
  },
  bakery: {
    title: "烘焙栗子蛋糕",
    minutes: 60,
    demoSeconds: 45,
    description: "炉火正暖，蛋糕可以送给居民或售卖。",
    hint: "炉火很稳，你也可以慢慢来。",
    cost: [{ key: "chestnut", amount: 1 }],
    rewards: [{ key: "cake", amount: 1 }, { key: "coins", amount: 3 }],
    unlockAt: 8
  },
  caravan: {
    title: "等待远方商队",
    minutes: 180,
    demoSeconds: 60,
    description: "把物品交给商队，它会从远方带回一点新东西。",
    hint: "商队沿着小路离开了。现实里你继续生活。",
    cost: [{ key: "tomato", amount: 3 }],
    rewards: [{ key: "map", amount: 1 }],
    random: [
      { key: "furniture", amount: 1, chance: 0.45 },
      { key: "ore", amount: 1, chance: 0.5 }
    ],
    unlockAt: 10
  }
};

const initialState = {
  resources: { coins: 20, seed: 2, wood: 3 },
  completed: 0,
  activeTask: null,
  logs: ["今天回来啦。我们继续吧。"],
  planted: false
};

let state = loadState();
let selectedAction = null;
let timer = null;

const el = {
  resourceRow: document.querySelector("#resourceRow"),
  actionList: document.querySelector("#actionList"),
  inventoryGrid: document.querySelector("#inventoryGrid"),
  storyLog: document.querySelector("#storyLog"),
  goalTitle: document.querySelector("#goalTitle"),
  goalText: document.querySelector("#goalText"),
  activeTaskTitle: document.querySelector("#activeTaskTitle"),
  activeTaskText: document.querySelector("#activeTaskText"),
  confirmDialog: document.querySelector("#confirmDialog"),
  confirmTitle: document.querySelector("#confirmTitle"),
  confirmText: document.querySelector("#confirmText"),
  waitDialog: document.querySelector("#waitDialog"),
  waitTitle: document.querySelector("#waitTitle"),
  waitHint: document.querySelector("#waitHint"),
  timeLeft: document.querySelector("#timeLeft"),
  progressBar: document.querySelector("#progressBar"),
  harvestDialog: document.querySelector("#harvestDialog"),
  harvestTitle: document.querySelector("#harvestTitle"),
  harvestItems: document.querySelector("#harvestItems"),
  harvestText: document.querySelector("#harvestText"),
  resetButton: document.querySelector("#resetButton"),
  pauseButton: document.querySelector("#pauseButton"),
  stayButton: document.querySelector("#stayButton")
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...initialState, ...JSON.parse(raw) } : structuredClone(initialState);
  } catch {
    return structuredClone(initialState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins <= 0) return `${secs} 秒`;
  return `${mins} 分 ${String(secs).padStart(2, "0")} 秒`;
}

function isUnlocked(action) {
  return state.completed >= action.unlockAt;
}

function canAfford(action) {
  if (!action.cost) return true;
  return action.cost.every((cost) => (state.resources[cost.key] || 0) >= cost.amount);
}

function render() {
  renderResources();
  renderActions();
  renderInventory();
  renderStory();
  renderGoal();
  renderMap();
  renderActiveTask();
}

function renderResources() {
  const keys = ["coins", "seed", "tomato", "wood", "flower", "ore"];
  el.resourceRow.innerHTML = keys
    .filter((key) => state.resources[key])
    .map((key) => `<div class="resource-pill">${items[key].name} ${state.resources[key]}</div>`)
    .join("");
}

function renderActions() {
  el.actionList.innerHTML = Object.entries(actions)
    .filter(([, action]) => isUnlocked(action))
    .map(([key, action]) => {
      const disabled = Boolean(state.activeTask) || !canAfford(action);
      const costText = action.cost ? `消耗：${action.cost.map((c) => `${items[c.key].name} x${c.amount}`).join("、")}` : "不消耗资源";
      return `
        <button class="action-button" data-key="${key}" ${disabled ? "disabled" : ""}>
          <strong>${action.title}</strong>
          <span>${action.description}</span>
          <span>等待：${action.minutes} 分钟，演示约 ${action.demoSeconds} 秒。${costText}</span>
        </button>
      `;
    })
    .join("");

  document.querySelectorAll(".action-button").forEach((button) => {
    button.addEventListener("click", () => openConfirm(button.dataset.key));
  });
}

function renderInventory() {
  const entries = Object.entries(state.resources).filter(([, amount]) => amount > 0);
  el.inventoryGrid.innerHTML = entries
    .map(([key, amount]) => `
      <div class="item-card">
        <strong>${items[key].name} x${amount}</strong>
        <span>${items[key].use}</span>
      </div>
    `)
    .join("");
}

function renderStory() {
  el.storyLog.innerHTML = state.logs.slice(-6).reverse().map((log) => `<p>${log}</p>`).join("");
}

function renderGoal() {
  if (state.activeTask) {
    el.goalTitle.textContent = "等待正在进行";
    el.goalText.textContent = "世界正在慢慢长大。你可以把这段时间留给现实里的自己。";
  } else if (state.completed < 1) {
    el.goalTitle.textContent = "先开垦第一块田";
    el.goalText.textContent = "一开始只需要做这一件小事。";
  } else if (state.completed < 5) {
    el.goalTitle.textContent = "种几株番茄，修一修小屋";
    el.goalText.textContent = "农场会一点点变得像家。";
  } else if (state.completed < 8) {
    el.goalTitle.textContent = "听听小狐狸的请求";
    el.goalText.textContent = "有新朋友来到草地边，想做一个栗子蛋糕。";
  } else {
    el.goalTitle.textContent = "探索矿场和远方商队";
    el.goalText.textContent = "更多材料和来信会让农场继续长大。";
  }
}

function renderMap() {
  document.querySelector(".plot-b").classList.toggle("locked", state.completed < 1);
  document.querySelector(".plot-b").classList.toggle("planted", state.planted);
  document.querySelector(".orchard").classList.toggle("locked", state.completed < 5);
  document.querySelector(".mine").classList.toggle("locked", state.completed < 8);
  document.querySelector(".bakery").classList.toggle("locked", state.completed < 8);
  document.querySelector(".caravan").classList.toggle("locked", state.completed < 10);
}

function renderActiveTask() {
  if (!state.activeTask) {
    el.activeTaskTitle.textContent = "没有进行中的等待";
    el.activeTaskText.textContent = "选一个小行动，然后把时间留给现实里的自己。";
    return;
  }
  const action = actions[state.activeTask.key];
  el.activeTaskTitle.textContent = action.title;
  el.activeTaskText.textContent = `还剩 ${formatDuration(state.activeTask.remaining)}。小树会在这里等你回来。`;
}

function openConfirm(key) {
  const action = actions[key];
  selectedAction = key;
  el.confirmTitle.textContent = action.title;
  const rewards = action.rewards.map((reward) => `${items[reward.key].name} x${reward.amount}`).join("、");
  el.confirmText.textContent = `需要等待 ${action.minutes} 分钟。演示版本约 ${action.demoSeconds} 秒。可能获得：${rewards}。`;
  el.confirmDialog.showModal();
}

el.confirmDialog.addEventListener("close", () => {
  if (el.confirmDialog.returnValue === "start" && selectedAction) {
    startTask(selectedAction);
  }
  selectedAction = null;
});

function startTask(key) {
  const action = actions[key];
  if (!canAfford(action) || state.activeTask) return;
  if (action.cost) {
    action.cost.forEach((cost) => {
      state.resources[cost.key] -= cost.amount;
    });
  }
  state.activeTask = {
    key,
    remaining: action.demoSeconds,
    total: action.demoSeconds
  };
  state.logs.push(`开始了：${action.title}。等待的时候，顺便去做点什么吧。`);
  saveState();
  render();
  openWait();
}

function openWait() {
  if (!state.activeTask) return;
  const action = actions[state.activeTask.key];
  el.waitTitle.textContent = action.title;
  el.waitHint.textContent = action.hint;
  updateProgress();
  el.waitDialog.showModal();
  startTimer();
}

function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (!state.activeTask || !el.waitDialog.open) return;
    state.activeTask.remaining -= 1;
    if (state.activeTask.remaining <= 0) {
      completeTask();
      return;
    }
    saveState();
    updateProgress();
    renderActiveTask();
  }, DEMO_MINUTE_MS);
}

function updateProgress() {
  if (!state.activeTask) return;
  const { remaining, total } = state.activeTask;
  const done = Math.max(0, Math.min(100, ((total - remaining) / total) * 100));
  el.progressBar.style.width = `${done}%`;
  el.timeLeft.textContent = `还要 ${formatDuration(remaining)} 才能完成`;
}

function completeTask() {
  clearInterval(timer);
  const active = state.activeTask;
  const action = actions[active.key];
  const gained = [...action.rewards];
  if (action.random) {
    action.random.forEach((reward) => {
      if (Math.random() <= reward.chance) gained.push(reward);
    });
  }
  gained.forEach((reward) => {
    state.resources[reward.key] = (state.resources[reward.key] || 0) + reward.amount;
  });
  state.completed += 1;
  state.activeTask = null;
  if (active.key === "tomato") state.planted = true;

  addMilestoneLogs(active.key);
  saveState();
  render();

  if (el.waitDialog.open) el.waitDialog.close();
  el.harvestTitle.textContent = `${action.title}完成了`;
  el.harvestItems.innerHTML = gained
    .map((reward) => `<div class="harvest-item">${items[reward.key].name} x${reward.amount}：${items[reward.key].use}</div>`)
    .join("");
  el.harvestText.textContent = "这次等待带来了一点新东西。现实里的你，也已经向前走了一点。";
  el.harvestDialog.showModal();
}

function addMilestoneLogs(key) {
  if (key === "fox") {
    state.logs.push("小狐狸说：谢谢！蛋糕好了。");
  } else if (key === "caravan") {
    state.logs.push("商队回来了，带来一小片远方的地图。");
  } else {
    state.logs.push("一切都还在。我们继续吧。");
  }

  if (state.completed === 1) state.logs.push("第二块田露出了松软的泥土。");
  if (state.completed === 5) state.logs.push("小狐狸来到草地边：这里好美，我可以一起住在这里吗？");
  if (state.completed === 8) state.logs.push("矿洞和烘焙坊的路标出现了。");
  if (state.completed === 10) state.logs.push("远方商队沿着小路慢慢靠近。");
}

el.pauseButton.addEventListener("click", () => {
  clearInterval(timer);
  saveState();
  el.waitDialog.close();
  state.logs.push("世界先暂停一下。小树会在这里等你回来。");
  saveState();
  render();
});

el.stayButton.addEventListener("click", () => {
  startTimer();
});

el.activeTaskPanel.addEventListener("click", () => {
  if (state.activeTask) openWait();
});

document.querySelectorAll("[data-action]").forEach((node) => {
  node.addEventListener("click", () => {
    const key = node.dataset.action;
    if (actions[key] && isUnlocked(actions[key]) && !state.activeTask && canAfford(actions[key])) {
      openConfirm(key);
    }
  });
});

el.resetButton.addEventListener("click", () => {
  const ok = window.confirm("要把农场回到第一天吗？当前本地进度会被清除。");
  if (!ok) return;
  state = structuredClone(initialState);
  saveState();
  render();
});

window.addEventListener("beforeunload", (event) => {
  if (!state.activeTask || !el.waitDialog.open) return;
  event.preventDefault();
  event.returnValue = "离开后，小树会暂时停止生长。没关系，回来继续就好。";
});

render();
if (state.activeTask) {
  state.logs.push("今天回来啦。我们继续吧。");
  saveState();
  render();
}
