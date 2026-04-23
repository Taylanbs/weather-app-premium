const readline = require("readline");
const { getWeather } = require("./api/weatherService");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question("Digite a cidade: ", async (city) => {
  const data = await getWeather(city);

  if (!data) {
    console.log("Cidade não encontrada.");
  } else {
    console.log(`\n📍 ${data.name}, ${data.country}`);
    console.log(`🌡️ ${data.temperature}°C`);
    console.log(`💨 ${data.wind} km/h`);
  }

  rl.close();
});