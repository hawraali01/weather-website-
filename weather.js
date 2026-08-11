const API_KEY = "4718bc408d25a23d6b10f11a1a62f98b";
const WEATHER_API =
    "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_API =
    "https://api.openweathermap.org/data/2.5/forecast";

const AIR_API =
    "https://api.openweathermap.org/data/2.5/air_pollution";


const cityInput = document.getElementById("cityInput");

const searchBtn = document.getElementById("searchBtn");

const loadingScreen =
    document.getElementById("loadingScreen");


function getWeatherIcon(weatherId) {

    if (weatherId >= 200 && weatherId < 300) {
        return "fa-solid fa-cloud-bolt";
    }

    if (weatherId >= 300 && weatherId < 400) {
        return "fa-solid fa-cloud-rain";
    }

    if (weatherId >= 500 && weatherId < 600) {
        return "fa-solid fa-cloud-showers-heavy";
    }

    if (weatherId >= 600 && weatherId < 700) {
        return "fa-solid fa-snowflake";
    }

    if (weatherId >= 700 && weatherId < 800) {
        return "fa-solid fa-smog";
    }

    if (weatherId === 800) {
        return "fa-solid fa-sun";
    }

    if (weatherId > 800) {
        return "fa-solid fa-cloud-sun";
    }

    return "fa-solid fa-cloud";
}

function celsius(temp) {

    return Math.round(temp) + "°";
}

function showLoading() {

    loadingScreen.classList.remove("hidden");
}


function hideLoading() {

    loadingScreen.classList.add("hidden");
}

async function getWeather(city) {

    try {

        showLoading();

        const weatherResponse = await fetch(
            `${WEATHER_API}?q=${city}&appid=${API_KEY}&units=metric`
        );


        if (!weatherResponse.ok) {

            throw new Error(
                "City not found or API error."
            );

        }


        const weatherData =
            await weatherResponse.json();


        const forecastResponse = await fetch(
            `${FORECAST_API}?q=${city}&appid=${API_KEY}&units=metric`
        );


        const forecastData =
            await forecastResponse.json();

        const airResponse = await fetch(
            `${AIR_API}?lat=${weatherData.coord.lat}&lon=${weatherData.coord.lon}&appid=${API_KEY}`
        );


        const airData =
            await airResponse.json();


        updateCurrentWeather(weatherData);

        updateHourlyForecast(forecastData);

        updateChart(forecastData);

        updateAirQuality(airData);

        updateWidget(weatherData);

        hideLoading();


    } catch (error) {

        hideLoading();

        console.error(error);

        alert(
            "Could not load weather data. Check your city name and API key."
        );
    }
}

function updateCurrentWeather(data) {

    const temperature =
        Math.round(data.main.temp);

    const feelsLike =
        Math.round(data.main.feels_like);


    document.getElementById(
        "locationName"
    ).textContent =
        `${data.name}, ${data.sys.country}`;


    document.getElementById(
        "radarLocation"
    ).textContent =
        data.name;


    document.getElementById(
        "weatherDescription"
    ).textContent =
        data.weather[0].description;


    document.getElementById(
        "topTemperature"
    ).textContent =
        `${temperature}° / ${Math.round(data.main.temp_min)}°`;


    document.getElementById(
        "feelsLike"
    ).textContent =
        `${feelsLike}°`;


    document.getElementById(
        "windSpeed"
    ).textContent =
        data.wind.speed;


    document.getElementById(
        "visibility"
    ).textContent =
        (data.visibility / 1000).toFixed(1);


    document.getElementById(
        "pressureValue"
    ).textContent =
        data.main.pressure;


    document.getElementById(
        "precipitation"
    ).textContent =
        data.rain
            ? (data.rain["1h"] || 0).toFixed(1)
            : "0.0";

    const mainIcon =
        document.getElementById("mainWeatherIcon");

    mainIcon.className =
        getWeatherIcon(data.weather[0].id);


    document.getElementById(
        "widgetTemp"
    ).textContent =
        `${temperature}°`;

}

function updateHourlyForecast(data) {

    const container =
        document.getElementById("hourlyForecast");


    container.innerHTML = "";


    const forecasts =
        data.list.slice(0, 6);


    forecasts.forEach((item, index) => {

        const date =
            new Date(item.dt * 1000);


        const hour =
            date.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            });


        const temp =
            Math.round(item.main.temp);


        const rain =
            Math.round(
                (item.pop || 0) * 100
            );


        const icon =
            getWeatherIcon(
                item.weather[0].id
            );


        const card =
            document.createElement("div");


        card.className =
            `hour-item ${index === 0 ? "active" : ""}`;


        card.innerHTML = `

            <span class="time">
                ${hour}
            </span>

            <i class="${icon}"></i>

            <span class="temp">
                ${temp}°
            </span>

            <span class="rain">
                ${rain}% rain
            </span>

        `;


        container.appendChild(card);

    });

}

let temperatureChart = null;


function updateChart(data) {

    const ctx =
        document.getElementById(
            "temperatureChart"
        );


    const forecasts =
        data.list.slice(0, 8);


    const labels =
        forecasts.map(item => {

            const date =
                new Date(item.dt * 1000);

            return date.toLocaleTimeString([], {
                hour: "2-digit"
            });

        });


    const temperatures =
        forecasts.map(
            item => Math.round(item.main.temp)
        );


    if (temperatureChart) {

        temperatureChart.destroy();

    }


    temperatureChart =
        new Chart(ctx, {

            type: "line",

            data: {

                labels: labels,

                datasets: [{

                    label: "Temperature",

                    data: temperatures,

                    borderColor: "#C5D2F8",

                    backgroundColor:
                        "rgba(197,210,248,.15)",

                    borderWidth: 3,

                    fill: true,

                    tension: .45,

                    pointRadius: 4,

                    pointBackgroundColor:
                        "#FFFFFF",

                    pointBorderColor:
                        "#C5D2F8"

                }]

            },


            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {

                        display: false

                    }

                },


                scales: {

                    x: {

                        grid: {

                            color:
                                "rgba(255,255,255,.08)"

                        },

                        ticks: {

                            color:
                                "rgba(255,255,255,.55)",

                            font: {

                                size: 10

                            }

                        }

                    },


                    y: {

                        grid: {

                            color:
                                "rgba(255,255,255,.08)"

                        },

                        ticks: {

                            color:
                                "rgba(255,255,255,.55)",

                            callback: function(value) {

                                return value + "°";

                            }

                        }

                    }

                }

            }

        });

}

function updateAirQuality(data) {

    if (
        !data ||
        !data.list ||
        !data.list.length
    ) {
        return;
    }


    const air =
        data.list[0];


    const components =
        air.components;


    const aqi =
        air.main.aqi;



    const statusMap = {

        1: "Good",

        2: "Fair",

        3: "Moderate",

        4: "Poor",

        5: "Very Poor"

    };


    const descriptionMap = {

        1: "Air quality is considered good.",

        2: "Air quality is generally acceptable.",

        3: "Air quality is moderate.",

        4: "Air quality may affect sensitive people.",

        5: "Air quality is unhealthy."

    };


    document.getElementById(
        "aqiValue"
    ).textContent =
        aqi;


    document.getElementById(
        "aqiStatus"
    ).textContent =
        statusMap[aqi];


    document.getElementById(
        "aqiDescription"
    ).textContent =
        descriptionMap[aqi];


    document.getElementById(
        "pm25"
    ).textContent =
        components.pm2_5.toFixed(1);


    document.getElementById(
        "pm10"
    ).textContent =
        components.pm10.toFixed(1);


    document.getElementById(
        "no2"
    ).textContent =
        components.no2.toFixed(1);


    document.getElementById(
        "so2"
    ).textContent =
        components.so2.toFixed(1);


    document.getElementById(
        "co"
    ).textContent =
        components.co.toFixed(1);

}

function updateWidget(data) {

    const temperature =
        Math.round(data.main.temp);


    document.getElementById(
        "widgetWeatherTemp"
    ).textContent =
        `${temperature}°`;


    document.getElementById(
        "widgetWeatherText"
    ).textContent =
        data.weather[0].description;


    const widgetIcon =
        document.getElementById(
            "widgetIcon"
        );


    widgetIcon.className =
        getWeatherIcon(
            data.weather[0].id
        );

}

function updateClock() {

    const now = new Date();


    document.getElementById(
        "widgetHour"
    ).textContent =
        String(now.getHours())
            .padStart(2, "0");


    document.getElementById(
        "widgetMinute"
    ).textContent =
        String(now.getMinutes())
            .padStart(2, "0");

}


setInterval(updateClock, 1000);

updateClock();


/* ================= SEARCH ================= */

searchBtn.addEventListener(
    "click",
    () => {

        const city =
            cityInput.value.trim();


        if (!city) {

            alert("Please enter a city.");

            return;

        }


        getWeather(city);

    }
);


cityInput.addEventListener(
    "keydown",
    event => {

        if (event.key === "Enter") {

            searchBtn.click();

        }

    }
);
getWeather("Baghdad");