// Weather Dashboard JavaScript

// Mock API data for demonstration (in real app, this would come from OpenWeatherMap API)
const mockWeatherData = {
    "New York": {
        current: {
            city: "New York",
            country: "US",
            temp: 22,
            description: "partly cloudy",
            humidity: 65,
            windSpeed: 12,
            visibility: 10,
            feelsLike: 25,
            icon: "fas fa-cloud-sun"
        },
        hourly: [
            { time: "12:00", temp: 22, icon: "fas fa-sun" },
            { time: "13:00", temp: 24, icon: "fas fa-cloud-sun" },
            { time: "14:00", temp: 26, icon: "fas fa-cloud-sun" },
            { time: "15:00", temp: 25, icon: "fas fa-cloud" },
            { time: "16:00", temp: 23, icon: "fas fa-cloud-rain" },
            { time: "17:00", temp: 21, icon: "fas fa-cloud-rain" }
        ],
        forecast: [
            { day: "Today", high: 26, low: 18, icon: "fas fa-cloud-sun" },
            { day: "Tomorrow", high: 28, low: 20, icon: "fas fa-sun" },
            { day: "Wednesday", high: 24, low: 16, icon: "fas fa-cloud-rain" },
            { day: "Thursday", high: 22, low: 14, icon: "fas fa-cloud" },
            { day: "Friday", high: 25, low: 17, icon: "fas fa-cloud-sun" }
        ]
    },
    "London": {
        current: {
            city: "London",
            country: "UK",
            temp: 15,
            description: "overcast clouds",
            humidity: 78,
            windSpeed: 8,
            visibility: 6,
            feelsLike: 13,
            icon: "fas fa-cloud"
        },
        hourly: [
            { time: "12:00", temp: 15, icon: "fas fa-cloud" },
            { time: "13:00", temp: 16, icon: "fas fa-cloud" },
            { time: "14:00", temp: 17, icon: "fas fa-cloud-rain" },
            { time: "15:00", temp: 16, icon: "fas fa-cloud-rain" },
            { time: "16:00", temp: 14, icon: "fas fa-cloud-rain" },
            { time: "17:00", temp: 13, icon: "fas fa-cloud" }
        ],
        forecast: [
            { day: "Today", high: 17, low: 12, icon: "fas fa-cloud" },
            { day: "Tomorrow", high: 19, low: 14, icon: "fas fa-cloud-rain" },
            { day: "Wednesday", high: 16, low: 10, icon: "fas fa-cloud-rain" },
            { day: "Thursday", high: 18, low: 13, icon: "fas fa-cloud-sun" },
            { day: "Friday", high: 20, low: 15, icon: "fas fa-sun" }
        ]
    },
    "Tokyo": {
        current: {
            city: "Tokyo",
            country: "JP",
            temp: 28,
            description: "clear sky",
            humidity: 55,
            windSpeed: 6,
            visibility: 15,
            feelsLike: 31,
            icon: "fas fa-sun"
        },
        hourly: [
            { time: "12:00", temp: 28, icon: "fas fa-sun" },
            { time: "13:00", temp: 30, icon: "fas fa-sun" },
            { time: "14:00", temp: 32, icon: "fas fa-sun" },
            { time: "15:00", temp: 31, icon: "fas fa-cloud-sun" },
            { time: "16:00", temp: 29, icon: "fas fa-cloud-sun" },
            { time: "17:00", temp: 27, icon: "fas fa-cloud" }
        ],
        forecast: [
            { day: "Today", high: 32, low: 24, icon: "fas fa-sun" },
            { day: "Tomorrow", high: 34, low: 26, icon: "fas fa-sun" },
            { day: "Wednesday", high: 31, low: 23, icon: "fas fa-cloud-sun" },
            { day: "Thursday", high: 29, low: 21, icon: "fas fa-cloud" },
            { day: "Friday", high: 27, low: 19, icon: "fas fa-cloud-rain" }
        ]
    }
};

// Popular cities for suggestions
const popularCities = [
    "New York", "London", "Tokyo", "Paris", "Sydney", "Berlin",
    "Mumbai", "Dubai", "Toronto", "Singapore", "Rome", "Madrid"
];

// Global variables
let currentData = null;
let isCelsius = true;

// DOM elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const searchSuggestions = document.getElementById('search-suggestions');
const loading = document.getElementById('loading');
const errorModal = document.getElementById('error-modal');
const errorMessage = document.getElementById('error-message');
const errorClose = document.getElementById('error-close');
const celsiusBtn = document.getElementById('celsius');
const fahrenheitBtn = document.getElementById('fahrenheit');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    updateCurrentDate();
    loadDefaultCity();
});

// Setup event listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    cityInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    cityInput.addEventListener('input', handleSearchInput);
    locationBtn.addEventListener('click', getCurrentLocation);
    errorClose.addEventListener('click', hideError);

    celsiusBtn.addEventListener('click', () => setTemperatureUnit(true));
    fahrenheitBtn.addEventListener('click', () => setTemperatureUnit(false));

    // Click outside suggestions to hide
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.search-box')) {
            hideSuggestions();
        }
    });
}

// Handle search input for suggestions
function handleSearchInput() {
    const query = cityInput.value.trim().toLowerCase();

    if (query.length < 2) {
        hideSuggestions();
        return;
    }

    const suggestions = popularCities.filter(city =>
        city.toLowerCase().includes(query)
    ).slice(0, 5);

    showSuggestions(suggestions);
}

// Show search suggestions
function showSuggestions(suggestions) {
    searchSuggestions.innerHTML = '';

    if (suggestions.length === 0) {
        hideSuggestions();
        return;
    }

    suggestions.forEach(city => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.textContent = city;
        item.addEventListener('click', () => {
            cityInput.value = city;
            hideSuggestions();
            searchWeather(city);
        });
        searchSuggestions.appendChild(item);
    });

    searchSuggestions.style.display = 'block';
}

// Hide suggestions
function hideSuggestions() {
    searchSuggestions.style.display = 'none';
}

// Handle search
function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        searchWeather(city);
        hideSuggestions();
    }
}

// Search weather for city
async function searchWeather(city) {
    showLoading();

    try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Check if we have mock data for this city
        const cityKey = Object.keys(mockWeatherData).find(key =>
            key.toLowerCase() === city.toLowerCase()
        );

        if (cityKey) {
            currentData = mockWeatherData[cityKey];
            displayWeatherData(currentData);
        } else {
            throw new Error(`Weather data not available for ${city}. Try: ${Object.keys(mockWeatherData).join(', ')}`);
        }

    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

// Get current location
function getCurrentLocation() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by this browser.');
        return;
    }

    showLoading();

    navigator.geolocation.getCurrentPosition(
        async function(position) {
            try {
                // Simulate reverse geocoding
                await new Promise(resolve => setTimeout(resolve, 1000));

                // For demo, just use New York as default location
                currentData = mockWeatherData["New York"];
                displayWeatherData(currentData);
                cityInput.value = "New York";

            } catch (error) {
                showError('Unable to get weather for your location.');
            } finally {
                hideLoading();
            }
        },
        function(error) {
            hideLoading();
            showError('Unable to access your location. Please search for a city manually.');
        }
    );
}

// Display weather data
function displayWeatherData(data) {
    const current = data.current;

    // Update current weather
    document.getElementById('current-city').textContent = `${current.city}, ${current.country}`;
    document.getElementById('current-temp').textContent = isCelsius ?
        `${current.temp}°` : `${celsiusToFahrenheit(current.temp)}°`;
    document.getElementById('current-description').textContent = current.description;
    document.getElementById('current-icon').className = current.icon;

    // Update weather details
    document.getElementById('visibility').textContent = `${current.visibility} km`;
    document.getElementById('humidity').textContent = `${current.humidity}%`;
    document.getElementById('wind-speed').textContent = `${current.windSpeed} km/h`;
    document.getElementById('feels-like').textContent = isCelsius ?
        `${current.feelsLike}°` : `${celsiusToFahrenheit(current.feelsLike)}°`;

    // Update hourly forecast
    displayHourlyForecast(data.hourly);

    // Update 5-day forecast
    displayWeeklyForecast(data.forecast);
}

// Display hourly forecast
function displayHourlyForecast(hourlyData) {
    const container = document.getElementById('hourly-container');
    container.innerHTML = '';

    hourlyData.forEach(hour => {
        const item = document.createElement('div');
        item.className = 'hourly-item';
        item.innerHTML = `
            <h4>${hour.time}</h4>
            <i class="${hour.icon}"></i>
            <p>${isCelsius ? hour.temp : celsiusToFahrenheit(hour.temp)}°</p>
        `;
        container.appendChild(item);
    });
}

// Display weekly forecast
function displayWeeklyForecast(forecastData) {
    const container = document.getElementById('forecast-container');
    container.innerHTML = '';

    forecastData.forEach(day => {
        const item = document.createElement('div');
        item.className = 'forecast-item';
        item.innerHTML = `
            <h4>${day.day}</h4>
            <i class="${day.icon}"></i>
            <div class="forecast-temps">
                <span class="temp-high">${isCelsius ? day.high : celsiusToFahrenheit(day.high)}°</span>
                <span class="temp-low">${isCelsius ? day.low : celsiusToFahrenheit(day.low)}°</span>
            </div>
        `;
        container.appendChild(item);
    });
}

// Temperature conversion
function celsiusToFahrenheit(celsius) {
    return Math.round((celsius * 9/5) + 32);
}

function fahrenheitToCelsius(fahrenheit) {
    return Math.round((fahrenheit - 32) * 5/9);
}

// Set temperature unit
function setTemperatureUnit(celsius) {
    isCelsius = celsius;

    // Update button states
    celsiusBtn.classList.toggle('active', celsius);
    fahrenheitBtn.classList.toggle('active', !celsius);

    // Refresh display if we have data
    if (currentData) {
        displayWeatherData(currentData);
    }
}

// Update current date
function updateCurrentDate() {
    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
}

// Load default city
function loadDefaultCity() {
    // Load New York as default
    setTimeout(() => {
        searchWeather('New York');
        cityInput.value = 'New York';
    }, 500);
}

// Loading states
function showLoading() {
    loading.style.display = 'flex';
}

function hideLoading() {
    loading.style.display = 'none';
}

// Error handling
function showError(message) {
    errorMessage.textContent = message;
    errorModal.style.display = 'flex';
}

function hideError() {
    errorModal.style.display = 'none';
}

// Local storage for user preferences
function saveUserPreferences() {
    const preferences = {
        temperatureUnit: isCelsius ? 'celsius' : 'fahrenheit',
        lastCity: cityInput.value
    };
    localStorage.setItem('weatherAppPreferences', JSON.stringify(preferences));
}

function loadUserPreferences() {
    const saved = localStorage.getItem('weatherAppPreferences');
    if (saved) {
        const preferences = JSON.parse(saved);
        setTemperatureUnit(preferences.temperatureUnit === 'celsius');
        if (preferences.lastCity) {
            cityInput.value = preferences.lastCity;
        }
    }
}

// Auto-save preferences
window.addEventListener('beforeunload', saveUserPreferences);

// Weather background changer (bonus feature)
function updateBackgroundByWeather(description) {
    const body = document.body;
    const cleanDesc = description.toLowerCase();

    if (cleanDesc.includes('clear') || cleanDesc.includes('sunny')) {
        body.style.background = 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)';
    } else if (cleanDesc.includes('rain')) {
        body.style.background = 'linear-gradient(135deg, #636e72 0%, #2d3436 100%)';
    } else if (cleanDesc.includes('cloud')) {
        body.style.background = 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)';
    } else if (cleanDesc.includes('snow')) {
        body.style.background = 'linear-gradient(135deg, #ddd6fe 0%, #8b5cf6 100%)';
    }
}
