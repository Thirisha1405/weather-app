const apiKey = "1712bb004e4cf12d7054fedc54cde158";
const weatherBox = document.getElementById("weatherBox");
const loader = document.getElementById("loader");
const forecastBox = document.getElementById("forecast");
const body = document.body;

// Get weather by city
async function getWeather() {
  let city = document.getElementById("city").value;

  if(city === "") {
    alert("Enter city name bro!");
    return;
  }

  showLoader();

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();

    console.log(data); // debug

    if(data.cod !== 200) {
      alert("City not found ");
      hideLoader();
      return;
    }

    updateWeather(data);
    getForecast(data.coord.lat, data.coord.lon);

  } catch(err) {
    console.error(err);
    alert("Error fetching data bro ");
    hideLoader();
  }
}

//  Update UI
function updateWeather(data) {
  hideLoader();
  weatherBox.style.display = "block";

  document.getElementById("cityName").innerText = data.name;

  const temp = data.main.temp;
  document.getElementById("temp").innerText = `🌡️ ${temp} °C`;
  document.getElementById("desc").innerText = `☁️ ${data.weather[0].description}`;

  //  Color-coded temperature
  if(temp <= 10) document.getElementById("temp").style.color = "skyblue";
  else if(temp <= 25) document.getElementById("temp").style.color = "yellow";
  else document.getElementById("temp").style.color = "orange";

  //  Weather icon
  const iconCode = data.weather[0].icon;
  document.getElementById("weatherIcon").src =
    `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  //  Dynamic Background (FIXED)
  const weatherMain = data.weather[0].main.toLowerCase();
  console.log("Weather:", weatherMain);

  switch(true) {
    case weatherMain.includes("cloud"):
      body.style.background = "linear-gradient(to right, #bdc3c7, #2c3e50)";
      break;

    case weatherMain.includes("rain"):
    case weatherMain.includes("drizzle"):
      body.style.background = "linear-gradient(to right, #00c6ff, #0072ff)";
      break;

    case weatherMain.includes("clear"):
      body.style.background = "linear-gradient(to right, #fceabb, #f8b500)";
      break;

    case weatherMain.includes("snow"):
      body.style.background = "linear-gradient(to right, #e6dada, #274046)";
      break;

    case weatherMain.includes("mist"):
    case weatherMain.includes("haze"):
    case weatherMain.includes("fog"):
      body.style.background = "linear-gradient(to right, #757f9a, #d7dde8)";
      break;

    case weatherMain.includes("thunderstorm"):
      body.style.background = "linear-gradient(to right, #141e30, #243b55)";
      break;

    default:
      body.style.background = "linear-gradient(to right, #667eea, #764ba2)";
  }
}

// Loader
function showLoader() {
  loader.style.display = "block";
  weatherBox.style.display = "none";
}

function hideLoader() {
  loader.style.display = "none";
}

//  Current location
function getCurrentLocation() {
  if(navigator.geolocation) {
    showLoader();

    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const res = await fetch(url);
        const data = await res.json();
        console.log("Location weather:", data);

         if(data.cod === 200) {
          updateWeather(data); 
          getForecast(lat, lon);
          } else {
          alert("Location data error ");
          }

      } catch(err) {
        console.error(err);
        alert("Error fetching location data ");
        hideLoader();
      }

    }, () => {
      alert("Location permission denied ");
      hideLoader();
    });

  } else {
    alert("Geolocation not supported ");
  }
}

//  5-day forecast
async function getForecast(lat, lon) {
  try {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();

    displayForecast(data);

  } catch(err) {
    console.warn("Forecast error:", err);
  }
}

function displayForecast(data) {
  forecastBox.innerHTML = "";

  const list = data.list
    .filter(item => item.dt_txt.includes("12:00:00"))
    .slice(0, 5);

  list.forEach(item => {
    const div = document.createElement("div");
    div.className = "forecast-day";

    div.innerHTML = `
      <h4>${new Date(item.dt_txt).toLocaleDateString(undefined, { weekday: 'short' })}</h4>
      <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">
      <p>${item.main.temp} °C</p>
    `;

    forecastBox.appendChild(div);
  });
}