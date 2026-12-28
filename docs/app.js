const DEMO_DATA = {
  vitals: { weight: 182.0, bmi: 24.7, body_fat: 16.4, body_water: 58.2, muscle_mass: 148.5 },
  goalKcal: 2500,
  foods: [
    { name: "Grilled Chicken & Jasmine Rice", kcal: 720, time: "12:30 PM" },
    { name: "Whey Shake + Banana", kcal: 380, time: "03:45 PM" },
    { name: "Steak, Eggs & Avocado Bowl", kcal: 1050, time: "07:15 PM" }
  ]
};

let demoMode = true;
let userState = JSON.parse(localStorage.getItem("ps_hud_state")) || {
  vitals: { weight: 180.0, bmi: 24.5, body_fat: 17.5, body_water: 56.0, muscle_mass: 145.0 },
  goalKcal: 2500,
  foods: []
};

function renderHUD() {
  const data = demoMode ? DEMO_DATA : userState;
  const totalKcal = data.foods.reduce((sum, item) => sum + Number(item.kcal), 0);
  const kcalPct = Math.min(100, Math.round((totalKcal / data.goalKcal) * 100));

  document.getElementById("kcalText").textContent = `${totalKcal.toLocaleString()} / ${data.goalKcal.toLocaleString()} KCAL`;
  document.getElementById("kcalBar").style.width = `${kcalPct}%`;

  document.getElementById("muscleText").textContent = `${data.vitals.muscle_mass} LBS`;
  document.getElementById("muscleBar").style.width = `${Math.min(100, (data.vitals.muscle_mass / 190) * 100)}%`;

  document.getElementById("fatText").textContent = `${data.vitals.body_fat}%`;
  document.getElementById("fatBar").style.width = `${Math.min(100, data.vitals.body_fat * 2)}%`;

  document.getElementById("weightVal").textContent = `${data.vitals.weight} LBS`;
  document.getElementById("bmiVal").textContent = data.vitals.bmi;
  document.getElementById("waterVal").textContent = `${data.vitals.body_water}%`;

  const list = document.getElementById("foodList");
  list.innerHTML = "";
  if (data.foods.length === 0) {
    list.innerHTML = "<li><span>NO ITEMS EQUIPPED IN MEMORY SLOT</span><span>0 KCAL</span></li>";
  } else {
    data.foods.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `<span>[${item.time}] ${item.name}</span><span>+${item.kcal} KCAL</span>`;
      list.appendChild(li);
    });
  }

  document.getElementById("demoToggle").textContent = demoMode ? "DEMO MODE: ON" : "DEMO MODE: OFF";
}

function saveUserState() {
  localStorage.setItem("ps_hud_state", JSON.stringify(userState));
}

document.getElementById("demoToggle").addEventListener("click", () => {
  demoMode = !demoMode;
  renderHUD();
});

document.getElementById("foodForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (demoMode) demoMode = false;
  const name = document.getElementById("foodName").value.trim();
  const kcal = Number(document.getElementById("foodKcal").value);
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  userState.foods.unshift({ name, kcal, time });
  saveUserState();
  e.target.reset();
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
  saveUserState();
  e.target.reset();
  renderHUD();
});

document.getElementById("clearBtn").addEventListener("click", () => {
  demoMode = false;
  userState.foods = [];
  saveUserState();
  renderHUD();
});

renderHUD();
