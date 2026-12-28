const SAVED_ARCHIVE = [
  {
    name: "Flaming Hot Cheetos",
    calories: 560,
    protein: 0,
    carbs: 0,
    fat: 0,
    servings: "1 large bag",
    description: "Spicy crimson crunch ration. High energy burst, zero macro defense."
  },
  {
    name: "Rotisserie Style Pulled Chicken",
    calories: 110,
    protein: 20.0,
    carbs: 2.0,
    fat: 2.5,
    servings: "1.0 serving",
    description: "Lean slow-roasted protein core. Efficient muscle synthesis fuel."
  },
  {
    name: "Pulled Chicken with Barbecue Sauce",
    calories: 230,
    protein: 15.0,
    carbs: 12.0,
    fat: 3.5,
    servings: "3.0 servings",
    description: "Smoky glazed poultry ration. Balanced protein and carb recovery."
  },
  {
    name: "Beef Sirloin Steak Tips with Mushroom Gravy",
    calories: 120,
    protein: 13.0,
    carbs: 3.0,
    fat: 6.0,
    servings: "4.0 servings",
    description: "Savory dark-gravy beef ration. Dense strength & stamina booster."
  }
];

const DEMO_STATE = {
  vitals: { weight: 182.0, bmi: 24.7, body_fat: 16.4, body_water: 58.2, muscle_mass: 148.5 },
  goalKcal: 2500,
  archive: SAVED_ARCHIVE,
  todayLog: [
    { name: "Rotisserie Style Pulled Chicken", calories: 220, protein: 40, carbs: 4, fat: 5, servings: 2, time: "12:30 PM" },
    { name: "Beef Sirloin Steak Tips with Mushroom Gravy", calories: 240, protein: 26, carbs: 6, fat: 12, servings: 2, time: "06:15 PM" }
  ]
};

let demoMode = true;
let userState = JSON.parse(localStorage.getItem("ps_hud_v2")) || {
  vitals: { weight: 180.0, bmi: 24.5, body_fat: 17.5, body_water: 56.0, muscle_mass: 145.0 },
  goalKcal: 2500,
  archive: [...SAVED_ARCHIVE],
  todayLog: []
};

function saveState() {
  localStorage.setItem("ps_hud_v2", JSON.stringify(userState));
}

function consumeFromArchive(index) {
  if (demoMode) demoMode = false;
  const item = userState.archive[index];
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  userState.todayLog.unshift({
    name: item.name,
    calories: Number(item.calories),
    protein: Number(item.protein || 0),
    carbs: Number(item.carbs || 0),
    fat: Number(item.fat || 0),
    servings: 1,
    time
  });
  saveState();
  renderHUD();
}

function renderHUD() {
  const data = demoMode ? DEMO_STATE : userState;

  const totals = data.todayLog.reduce(
    (acc, item) => {
      acc.kcal += Number(item.calories || 0);
      acc.protein += Number(item.protein || 0);
      acc.carbs += Number(item.carbs || 0);
      acc.fat += Number(item.fat || 0);
      return acc;
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const kcalPct = Math.min(100, Math.round((totals.kcal / data.goalKcal) * 100));
  document.getElementById("kcalText").textContent = `${totals.kcal.toLocaleString()} / ${data.goalKcal.toLocaleString()} KCAL`;
  document.getElementById("kcalBar").style.width = `${kcalPct}%`;

  document.getElementById("proteinVal").textContent = `${totals.protein.toFixed(1)}g`;
  document.getElementById("carbsVal").textContent = `${totals.carbs.toFixed(1)}g`;
  document.getElementById("fatMacroVal").textContent = `${totals.fat.toFixed(1)}g`;

  document.getElementById("muscleText").textContent = `${data.vitals.muscle_mass} LBS`;
  document.getElementById("muscleBar").style.width = `${Math.min(100, (data.vitals.muscle_mass / 190) * 100)}%`;

  document.getElementById("fatText").textContent = `${data.vitals.body_fat}%`;
  document.getElementById("fatBar").style.width = `${Math.min(100, data.vitals.body_fat * 2)}%`;

  document.getElementById("weightVal").textContent = `${data.vitals.weight} LBS`;
  document.getElementById("bmiVal").textContent = data.vitals.bmi;
  document.getElementById("waterVal").textContent = `${data.vitals.body_water}%`;

  const archiveList = document.getElementById("archiveList");
  archiveList.innerHTML = "";
  data.archive.forEach((item, idx) => {
    const li = document.createElement("li");
    li.style.flexDirection = "column";
    li.style.gap = "6px";
    li.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <strong>${item.name} (${item.calories} kcal)</strong>
        <button class="ps-btn small-btn" onclick="consumeFromArchive(${idx})">+ CONSUME</button>
      </div>
      <div style="font-size:0.78rem; color:#94a3b8;">
        P: ${item.protein || 0}g | C: ${item.carbs || 0}g | F: ${item.fat || 0}g • Ref: ${item.servings}
      </div>
      <div style="font-size:0.78rem; color:#7dd3fc;">
        "${item.description || "Registered food item."}"
      </div>
    `;
    archiveList.appendChild(li);
  });

  const logList = document.getElementById("foodList");
  logList.innerHTML = "";
  if (data.todayLog.length === 0) {
    logList.innerHTML = "<li><span>NO RATIONS CONSUMED TODAY</span><span>0 KCAL</span></li>";
  } else {
    data.todayLog.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <span>[${item.time}] ${item.name} (x${item.servings}) — P:${item.protein}g C:${item.carbs}g F:${item.fat}g</span>
        <span>+${item.calories} KCAL</span>
      `;
      logList.appendChild(li);
    });
  }

  document.getElementById("demoToggle").textContent = demoMode ? "DEMO MODE: ON" : "DEMO MODE: OFF";
}

document.getElementById("demoToggle").addEventListener("click", () => {
  demoMode = !demoMode;
  renderHUD();
});

document.getElementById("foodForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (demoMode) demoMode = false;

  const name = document.getElementById("foodName").value.trim();
  const baseKcal = Number(document.getElementById("foodKcal").value);
  const servings = Number(document.getElementById("foodServings").value) || 1;
  const baseProtein = Number(document.getElementById("foodProtein").value) || 0;
  const baseCarbs = Number(document.getElementById("foodCarbs").value) || 0;
  const baseFat = Number(document.getElementById("foodFat").value) || 0;
  const description = document.getElementById("foodDesc").value.trim() || "Custom discovered ration.";
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  userState.todayLog.unshift({
    name,
    calories: Math.round(baseKcal * servings),
    protein: Number((baseProtein * servings).toFixed(1)),
    carbs: Number((baseCarbs * servings).toFixed(1)),
    fat: Number((baseFat * servings).toFixed(1)),
    servings,
    time
  });

  const exists = userState.archive.some((item) => item.name.toLowerCase() === name.toLowerCase());
  if (!exists) {
    userState.archive.unshift({
      name,
      calories: baseKcal,
      protein: baseProtein,
      carbs: baseCarbs,
      fat: baseFat,
      servings: "1.0 serving",
      description
    });
  }

  saveState();
  e.target.reset();
  document.getElementById("foodServings").value = "1";
  renderHUD();
});

document.getElementById("statForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (demoMode) demoMode = false;

  const weight = Number(document.getElementById("inputWeight").value);
  const muscle = Number(document.getElementById("inputMuscle").value);
  const fat = Number(document.getElementById("inputFat").value);
  const water = Number(document.getElementById("inputWater").value);
  const bmi = Number(((weight / (70 * 70)) * 703).toFixed(1));

  userState.vitals = { weight, bmi, body_fat: fat, body_water: water, muscle_mass: muscle };
  saveState();
  e.target.reset();
  renderHUD();
});

document.getElementById("clearBtn").addEventListener("click", () => {
  demoMode = false;
  userState.todayLog = [];
  saveState();
  renderHUD();
});

renderHUD();

