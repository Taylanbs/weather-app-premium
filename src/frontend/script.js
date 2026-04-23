document.getElementById("cityInput").addEventListener("keypress", function(e) {
  if (e.key === "Enter") buscarClima();
});

async function buscarClima() {
  const input = document.getElementById("cityInput").value;

  const cidades = input.split(",").map(c => c.trim());

  carregarMultiplasCidades(cidades);
}

async function carregarMultiplasCidades(cidades) {
  const resultado = document.getElementById("resultado");

  resultado.innerHTML = "Buscando...";

  const promessas = cidades.map(async (city) => {

    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}`;
    const geoData = await fetch(geoUrl).then(r => r.json());

    if (!geoData.results) return null;

    const { latitude, longitude, name, country } = geoData.results[0];

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
    const data = await fetch(weatherUrl).then(r => r.json());

    return {
      name,
      country,
      temp: data.current_weather.temperature,
      wind: data.current_weather.windspeed,
      isDay: data.current_weather.is_day,
      code: data.current_weather.weathercode
    };
  });

  const resultados = await Promise.all(promessas);

  aplicarClimaGlobal(resultados[0]); // usa a primeira cidade como base visual

  renderizarCidades(resultados.filter(r => r));
}

/* 🌦️ CLIMA GLOBAL */
function aplicarClimaGlobal(cidade) {
  const bg = document.querySelector(".background");
  const sun = document.querySelector(".sun");
  const moon = document.querySelector(".moon");
  const stars = document.querySelector(".stars");
  const rain = document.querySelector(".rain");

  sun.style.display = "none";
  moon.style.display = "none";
  stars.style.display = "none";
  rain.style.display = "none";

  const code = cidade.code;

  // CHUVA
  if ([51,53,55,61,63,65,80,81,82].includes(code)) {
    bg.style.background = "linear-gradient(#2c3e50, #4b79a1)";
    ativarChuva();
    return;
  }

  // NUBLADO
  if ([2,3,45].includes(code)) {
    bg.style.background = "linear-gradient(#bdc3c7, #2c3e50)";
    return;
  }

  // DIA
  if (cidade.isDay) {
    bg.style.background = "linear-gradient(#6ec6ca, #4bb8a9)";
    sun.style.display = "block";
  } else {
    bg.style.background = "linear-gradient(#0f2027, #203a43)";
    moon.style.display = "block";
    stars.style.display = "block";
  }
}

/* 🌧️ CHUVA REAL */
function ativarChuva() {
  const rain = document.querySelector(".rain");
  rain.innerHTML = "";

  for (let i = 0; i < 80; i++) {
    const drop = document.createElement("div");
    drop.classList.add("drop");

    drop.style.left = Math.random() * 100 + "vw";
    drop.style.animationDuration = (0.5 + Math.random()) + "s";

    rain.appendChild(drop);
  }

  rain.style.display = "block";
}

/* 🧩 RENDER */
function renderizarCidades(lista) {
  const resultado = document.getElementById("resultado");

  resultado.innerHTML = `
    <div class="multi-cards">
      ${lista.map(c => `
        <div class="mini-card">
          <div class="city">${c.name}, ${c.country}</div>
          <div class="temp">${c.temp}°C</div>
          <div>💨 ${c.wind} km/h</div>
        </div>
      `).join("")}
    </div>
  `;
}