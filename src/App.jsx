import { useState, useEffect } from "react";
import {
  Cloud, Droplet, Wind, Eye, Gauge, MapPin, Search
} from "lucide-react";
import { getCurrentWeather, getForecast } from "./api/weather";

export default function App() {
  const [city, setCity] = useState("London");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);

  useEffect(() => {
    fetchWeather(city);
  }, []);

  async function fetchWeather(cityName) {
    const data = await getCurrentWeather(cityName);
    setWeather(data);

    const forecastData = await getForecast(cityName);
    // Take 5 days forecast (every 8th item is roughly next day at same time)
    const dailyForecast = forecastData.list.filter((_, i) => i % 8 === 0).slice(0, 5);
    setForecast(dailyForecast);
  }

  if (!weather) return <p className="text-center mt-20">Loading...</p>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-blue-100 px-6 py-8">
      {/* HEADER */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Cloud className="text-blue-600" />
          <h1 className="text-3xl font-bold">Weather App</h1>
        </div>
        <p className="text-gray-600">
          Get real-time weather updates for any city
        </p>
      </div>

      {/* SEARCH */}
      <div className="mt-8 flex justify-center gap-3">
        <div className="relative w-full max-w-xl">
          <Search className="absolute left-4 top-3 text-gray-400" />
          <input
            className="w-full rounded-full py-3 pl-12 pr-4 outline-none shadow"
            placeholder="Enter city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchWeather(city)}
          />
        </div>
        <button
          className="bg-black text-white px-6 rounded-full"
          onClick={() => fetchWeather(city)}
        >
          Search
        </button>
      </div>

      {/* LOCATION */}
      <div className="text-center mt-8">
        <h2 className="text-2xl font-semibold">{weather.name}, {weather.sys.country}</h2>
        <p className="text-gray-600">{new Date().toLocaleDateString()}</p>
      </div>

      {/* MAIN WEATHER CARD */}
      <div className="mt-10 bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl text-white p-10 shadow-xl">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-6xl font-light">
              {Math.round(weather.main.temp)}°
              <span className="text-2xl align-top">C</span>
            </h1>
            <p className="opacity-90 mt-2">Feels like {Math.round(weather.main.feels_like)}°C</p>
          </div>
          <div className="text-center">
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              className="mx-auto"
            />
            <p className="mt-2">{weather.weather[0].main}</p>
          </div>
        </div>

        <hr className="my-8 opacity-30" />

        {/* STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          <Stat icon={<Droplet />} label="Humidity" value={`${weather.main.humidity}%`} />
          <Stat icon={<Wind />} label="Wind Speed" value={`${weather.wind.speed} m/s`} />
          <Stat icon={<Eye />} label="Visibility" value={`${weather.visibility / 1000} km`} />
          <Stat icon={<Gauge />} label="Pressure" value={`${weather.main.pressure} mb`} />
        </div>
      </div>

      {/* 5 DAY FORECAST */}
      <h3 className="mt-12 text-2xl font-semibold">5-Day Forecast</h3>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
        {forecast.map((f, idx) => (
          <Forecast
            key={idx}
            day={new Date(f.dt * 1000).toLocaleDateString("en-US", { weekday: "short" })}
            label={f.weather[0].main}
            max={`${Math.round(f.main.temp_max)}°`}
            min={`${Math.round(f.main.temp_min)}°`}
            icon={f.weather[0].icon}
          />
        ))}
      </div>

      {/* FOOTER */}
      <div className="mt-10 bg-blue-50 rounded-xl p-6 text-center text-gray-600">
        <p className="font-medium">Note:</p>
        <p>This app now uses real OpenWeatherMap data!</p>
      </div>
    </div>
  );
}

/* COMPONENTS */
function Stat({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      {icon}
      <div>
        <p className="opacity-80">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  );
}

function Forecast({ day, label, max, min, icon }) {
  return (
    <div className="bg-white rounded-2xl p-6 text-center shadow">
      <p className="font-medium">{day}</p>
      <img src={`https://openweathermap.org/img/wn/${icon}@2x.png`} className="mx-auto my-4" />
      <p>{label}</p>
      <p className="mt-2">
        <span className="font-semibold">{max}</span>{" "}
        <span className="text-gray-500">{min}</span>
      </p>
    </div>
  );
}
