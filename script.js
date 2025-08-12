const apiKey = "ed946eceb9ac0aafbeb0b7484ad3f98d"; // Replace with your OpenWeatherMap API key

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const errorMessage = document.querySelector('.error-message');

// DOM Elements for current weather
const cityNameEl = document.getElementById('city-name');
const currentDateEl = document.getElementById('current-date');
const weatherIconEl = document.getElementById('weather-icon');
const tempEl = document.getElementById('temp');
const weatherDescEl = document.getElementById('weather-desc');
const humidityValEl = document.getElementById('humidity-val');
const windSpeedEl = document.getElementById('wind-speed');
const forecastContainer = document.querySelector('.forecast-container');
const weatherInfoContainer = document.querySelector('.weather-info');

searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

function handleSearch() {
    const cityName = cityInput.value.trim();
    if (cityName) {
        getWeatherData(cityName);
        errorMessage.style.display = 'none';
        weatherInfoContainer.style.display = 'block';
        forecastContainer.style.display = 'flex';
    } else {
        alert('Please enter a city name.');
    }
}

async function getWeatherData(city) {
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const [currentWeatherResponse, forecastResponse] = await Promise.all([
            fetch(currentWeatherUrl),
            fetch(forecastUrl)
        ]);

        // Check for issues with the API key or city name
        if (currentWeatherResponse.status === 401 || forecastResponse.status === 401) {
            throw new Error('Invalid API Key. Please check your key in script.js.');
        }
        if (currentWeatherResponse.status === 404 || forecastResponse.status === 404) {
            throw new Error(`City '${city}' not found. Please check the spelling.`);
        }
        if (!currentWeatherResponse.ok || !forecastResponse.ok) {
            throw new Error('Could not fetch weather data. Please try again later.');
        }

        const currentWeatherData = await currentWeatherResponse.json();
        const forecastData = await forecastResponse.json();

        displayCurrentWeather(currentWeatherData);
        displayForecast(forecastData);

    } catch (error) {
        console.error('Weather App Error:', error); // Log the actual error
        showError(error.message);
    }
}

function displayCurrentWeather(data) {
    const { name, main, weather, wind, dt } = data;
    cityNameEl.textContent = name;
    currentDateEl.textContent = new Date(dt * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    weatherIconEl.src = `https://openweathermap.org/img/wn/${weather[0].icon}@4x.png`;
    tempEl.textContent = Math.round(main.temp);
    weatherDescEl.textContent = weather[0].description;
    humidityValEl.textContent = `${main.humidity}%`;
    windSpeedEl.textContent = `${wind.speed} m/s`;
}

function displayForecast(data) {
    forecastContainer.innerHTML = ''; // Clear previous forecast

    const dailyForecasts = data.list.filter(item => item.dt_txt.includes('12:00:00')).slice(0, 3);

    dailyForecasts.forEach(forecast => {
        const { main, weather, dt } = forecast;
        const day = new Date(dt * 1000).toLocaleDateString('en-US', { weekday: 'short' });

        const forecastItem = document.createElement('div');
        forecastItem.classList.add('forecast-item');
        forecastItem.innerHTML = `
            <p>${day}</p>
            <img src="https://openweathermap.org/img/wn/${weather[0].icon}@2x.png" alt="${weather[0].description}">
            <p>${Math.round(main.temp)}°C</p>
        `;
        forecastContainer.appendChild(forecastItem);
    });
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    weatherInfoContainer.style.display = 'none';
    forecastContainer.style.display = 'none';
}

// Load a default city on startup
window.addEventListener('load', () => {
    getWeatherData('Paris');
});
