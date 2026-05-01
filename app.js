// WeatherPulse — Weather Dashboard (uses Open-Meteo free API)
let useCelsius = true;
const WEATHER_CODES = {0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌧️',53:'🌧️',55:'🌧️',61:'🌧️',63:'🌧️',65:'🌧️',71:'❄️',73:'❄️',75:'❄️',80:'🌦️',81:'🌦️',82:'🌦️',95:'⛈️',96:'⛈️',99:'⛈️'};
const WEATHER_NAMES = {0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Rime fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Light snow',73:'Snow',75:'Heavy snow',80:'Rain showers',81:'Showers',82:'Heavy showers',95:'Thunderstorm',96:'Thunderstorm + hail',99:'Severe thunderstorm'};

async function fetchWeather() {
    const city = document.getElementById('city-input').value.trim();
    if (!city) return;
    const dash = document.getElementById('dashboard');
    dash.innerHTML = '<div class="loading">⏳ Loading...</div>';

    try {
        // Geocode
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
        const geoData = await geoRes.json();
        if (!geoData.results?.length) { dash.innerHTML = '<div class="loading">❌ City not found</div>'; return; }
        const { latitude: lat, longitude: lon, name, country } = geoData.results[0];

        // Weather
        const unit = useCelsius ? 'celsius' : 'fahrenheit';
        const wRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,apparent_temperature,weather_code,pressure_msl&daily=temperature_2m_max,temperature_2m_min,weather_code&temperature_unit=${unit}&wind_speed_unit=kmh&timezone=auto`);
        const w = await wRes.json();
        const c = w.current;
        const sym = useCelsius ? '°C' : '°F';
        const icon = WEATHER_CODES[c.weather_code] || '🌡️';
        const desc = WEATHER_NAMES[c.weather_code] || 'Unknown';

        dash.innerHTML = `
            <div class="current">
                <div class="weather-main">
                    <span class="weather-icon">${icon}</span>
                    <div>
                        <div class="weather-temp">${Math.round(c.temperature_2m)}${sym}</div>
                        <div class="weather-desc">${desc}</div>
                        <div class="weather-city">📍 ${name}, ${country}</div>
                    </div>
                </div>
                <div class="details-grid">
                    <div class="detail-card"><div class="detail-val">🌡️ ${Math.round(c.apparent_temperature)}${sym}</div><div class="detail-lbl">Feels Like</div></div>
                    <div class="detail-card"><div class="detail-val">💧 ${c.relative_humidity_2m}%</div><div class="detail-lbl">Humidity</div></div>
                    <div class="detail-card"><div class="detail-val">💨 ${c.wind_speed_10m} km/h</div><div class="detail-lbl">Wind Speed</div></div>
                    <div class="detail-card"><div class="detail-val">🔽 ${Math.round(c.pressure_msl)} hPa</div><div class="detail-lbl">Pressure</div></div>
                </div>
            </div>
            <div class="forecast">
                <h3>📅 5-Day Forecast</h3>
                <div class="forecast-grid">${w.daily.time.slice(1, 6).map((day, i) => {
                    const dIcon = WEATHER_CODES[w.daily.weather_code[i + 1]] || '🌡️';
                    const hi = Math.round(w.daily.temperature_2m_max[i + 1]);
                    const lo = Math.round(w.daily.temperature_2m_min[i + 1]);
                    const d = new Date(day);
                    return `<div class="forecast-card"><div class="forecast-day">${d.toLocaleDateString('en', {weekday:'short'})}</div><div class="forecast-icon">${dIcon}</div><div class="forecast-temp">${hi}${sym}</div><div class="forecast-range">${lo}${sym}</div></div>`;
                }).join('')}</div>
            </div>`;
    } catch (e) {
        dash.innerHTML = `<div class="loading">❌ Error: ${e.message}</div>`;
    }
}

function toggleUnit() {
    useCelsius = !useCelsius;
    document.getElementById('unit-label').textContent = useCelsius ? '°C' : '°F';
    fetchWeather();
}

document.getElementById('city-input').addEventListener('keydown', e => { if (e.key === 'Enter') fetchWeather(); });
document.addEventListener('DOMContentLoaded', fetchWeather);
