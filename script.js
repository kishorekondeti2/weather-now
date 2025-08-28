let chart; // store chart instance

async function getWeather() {
  const city = document.getElementById("cityInput").value;
  const resultDiv = document.getElementById("result");
  resultDiv.innerHTML = "Loading...";

  try {
    // 1. Get latitude & longitude
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      resultDiv.innerHTML = "❌ City not found!";
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // 2. Fetch weather
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m&daily=sunrise,sunset&timezone=auto`
    );
    const weatherData = await weatherRes.json();

    const { temperature, windspeed, weathercode } = weatherData.current_weather;
    const sunrise = weatherData.daily.sunrise[0];
    const sunset = weatherData.daily.sunset[0];

    // Weather descriptions
    const weatherDescriptions = {
      0: "☀️ Clear sky",
      1: "🌤️ Mainly clear",
      2: "⛅ Partly cloudy",
      3: "☁️ Overcast",
      45: "🌫️ Fog",
      61: "🌧️ Rain",
      71: "❄️ Snow",
    };
    const description = weatherDescriptions[weathercode] || "🌍 Weather";

    // 3. Build cards
    resultDiv.innerHTML = `
      <div class="card">
        <h2>${name}, ${country}</h2>
        <p>${description}</p>
        <p>🌡️ Temp: ${temperature} °C</p>
        <p>💨 Wind: ${windspeed} km/h</p>
        <p>🌅 Sunrise: ${new Date(sunrise).toLocaleTimeString()}</p>
        <p>🌇 Sunset: ${new Date(sunset).toLocaleTimeString()}</p>
      </div>
    `;

    // 4. Hourly Chart (next 72 hours = 3 days)
    const labels = weatherData.hourly.time.slice(0, 72).map(t =>
      new Date(t).toLocaleString([], { hour: "2-digit", day: "numeric", month: "short" })
    );
    const temps = weatherData.hourly.temperature_2m.slice(0, 72);

    if (chart) chart.destroy(); // destroy old chart if exists

    const ctx = document.getElementById("tempChart").getContext("2d");
    chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: labels,
        datasets: [{
          label: "Temperature (°C)",
          data: temps,
          borderColor: "orange",
          backgroundColor: "rgba(255, 165, 0, 0.2)",
          fill: true,
          tension: 0.3,
          pointRadius: 2
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: "white" } }
        },
        scales: {
          x: { ticks: { color: "white", maxRotation: 90, minRotation: 45 } },
          y: { ticks: { color: "white" } }
        }
      }
    });

  } catch (error) {
    resultDiv.innerHTML = "⚠️ Error fetching weather data.";
    console.error(error);
  }
}
