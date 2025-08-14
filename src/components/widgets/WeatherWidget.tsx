import { useEffect, useState } from "react";
import { Cloud, Sun, CloudRain, Thermometer, Droplets, MapPin } from "lucide-react";

interface WeatherData {
  temperature: number;
  humidity: number;
  condition: string;
  location: string;
}

const WeatherWidget = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);

  // Get weather icon
  const getWeatherIcon = (condition: string) => {
    if (condition.includes("clear")) return <Sun className="w-10 h-10 text-yellow-400" />;
    if (condition.includes("rain")) return <CloudRain className="w-10 h-10 text-blue-400" />;
    return <Cloud className="w-10 h-10 text-gray-300" />;
  };

  useEffect(() => {
    // Get user's location
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        // Fetch weather from Open-Meteo
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m`
        );
        const weatherData = await weatherRes.json();

        // Fetch location name from OpenCage (Free API key needed)
        const locRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
        );
        const locData = await locRes.json();

        setWeather({
          temperature: Math.round(weatherData.current_weather.temperature),
          humidity: weatherData.hourly.relativehumidity_2m[0],
          condition: weatherData.current_weather.weathercode === 0 ? "clear" : "cloudy",
          location: `${locData.city || locData.locality}, ${locData.countryName}`
        });
      },
      (error) => {
        console.error("Location access denied", error);
        setWeather({
          temperature: 0,
          humidity: 0,
          condition: "unknown",
          location: "Location not available"
        });
      }
    );
  }, []);

  if (!weather) {
    return (
  <div className="widget-card p-6 text-center animate-pulse text-foreground">
        <p className="text-muted-foreground">Fetching weather...</p>
      </div>
    );
  }

  return (
  <div className="widget-card p-6 rounded-xl shadow-lg text-foreground">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <MapPin className="w-5 h-5 text-red-400" />
          {weather.location}
        </h3>
        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
      </div>

      {/* Main Weather Info */}
      <div className="flex items-center justify-between">
        {/* Icon & Temp */}
        <div className="flex items-center gap-4">
          {getWeatherIcon(weather.condition)}
          <div>
            <div className="text-4xl font-extrabold">{weather.temperature}°C</div>
            <div className="text-sm text-gray-400 capitalize">{weather.condition}</div>
          </div>
        </div>

        {/* Details */}
        <div className="text-right space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Thermometer className="w-4 h-4 text-orange-400" />
            <span>Feels like {weather.temperature + 1}°</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Droplets className="w-4 h-4 text-blue-400" />
            <span>{weather.humidity}% Humidity</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;
