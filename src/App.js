import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

// Mock weather data for Tamil Nadu districts
const tamilNaduDistricts = [
  { id: 1, name: 'Chennai', temp: 32, humidity: 70, wind: 12, condition: 'Sunny' },
  { id: 2, name: 'Coimbatore', temp: 28, humidity: 65, wind: 10, condition: 'Partly Cloudy' },
  { id: 3, name: 'Madurai', temp: 34, humidity: 60, wind: 8, condition: 'Sunny' },
  { id: 4, name: 'Tiruchirappalli', temp: 33, humidity: 62, wind: 9, condition: 'Clear' },
  { id: 5, name: 'Salem', temp: 30, humidity: 68, wind: 11, condition: 'Partly Cloudy' },
  { id: 6, name: 'Tirunelveli', temp: 35, humidity: 58, wind: 7, condition: 'Sunny' },
  { id: 7, name: 'Tiruppur', temp: 29, humidity: 67, wind: 10, condition: 'Clear' },
  { id: 8, name: 'Erode', temp: 31, humidity: 64, wind: 9, condition: 'Sunny' },
  { id: 9, name: 'Vellore', temp: 32, humidity: 66, wind: 8, condition: 'Partly Cloudy' },
  { id: 10, name: 'Thoothukudi', temp: 33, humidity: 70, wind: 15, condition: 'Windy' },
];

function App() {
  const [selectedDistrict, setSelectedDistrict] = useState('Chennai');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [initialLoad, setInitialLoad] = useState(true);

  const fetchWeather = useCallback((districtName = 'Chennai') => {
    setLoading(true);
    setError('');
    
    try {
      // Find the selected district data
      const districtData = tamilNaduDistricts.find(
        district => district.name.toLowerCase() === districtName.toLowerCase()
      );
      
      if (!districtData) {
        throw new Error('District data not found');
      }
      
      // Format the data to match the expected weather object structure
      const weatherData = {
        name: districtData.name,
        main: {
          temp: districtData.temp,
          feels_like: districtData.temp + 2, // Slightly higher than actual temp
          humidity: districtData.humidity,
          pressure: 1010 + Math.floor(Math.random() * 10) // Random pressure around 1010
        },
        weather: [{
          main: districtData.condition,
          description: districtData.condition.toLowerCase(),
          icon: getWeatherIcon(districtData.condition)
        }],
        wind: {
          speed: districtData.wind
        },
        sys: {
          country: 'IN'
        }
      };
      
      setWeather(weatherData);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setError('Invalid API key. Please check your OpenWeather API key.');
      } else if (err.response && err.response.status === 404) {
        setError('City not found. Please try again.');
      } else {
        setError('Failed to fetch weather data. Please try again later.');
      }
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array since we don't use any external variables

  // Get appropriate weather icon based on condition
  const getWeatherIcon = (condition) => {
    const icons = {
      'sunny': '01d',
      'clear': '01d',
      'partly cloudy': '02d',
      'cloudy': '03d',
      'windy': '50d',
      'rain': '10d',
      'thunderstorm': '11d',
      'snow': '13d',
      'fog': '50d'
    };
    
    const lowerCondition = condition.toLowerCase();
    return icons[lowerCondition] || '01d';
  };

  // Handle district selection change
  const handleDistrictChange = (e) => {
    const districtName = e.target.value;
    setSelectedDistrict(districtName);
    fetchWeather(districtName);
  };

  // Fetch weather for default location on component mount
  useEffect(() => {
    if (initialLoad) {
      fetchWeather(selectedDistrict);
      setInitialLoad(false);
    }
  }, [initialLoad, selectedDistrict, fetchWeather]);

  return (
    <div className="app">
      <h1>Weather App</h1>
      
      <div className="search-form">
        <select 
          value={selectedDistrict}
          onChange={handleDistrictChange}
          className="district-select"
          disabled={loading}
        >
          {tamilNaduDistricts.map(district => (
            <option key={district.id} value={district.name}>
              {district.name}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-container">
          <h2>{weather.name}, {weather.sys.country}</h2>
          <div className="weather-main">
            <img
              src={`http://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
              className="weather-icon"
            />
            <div className="weather-temp">{Math.round(weather.main.temp)}°C</div>
            <div className="weather-condition">{weather.weather[0].main}</div>
          </div>
          <p className="weather-desc">{weather.weather[0].description}</p>
          <div className="weather-details">
            <div>Feels like: {Math.round(weather.main.feels_like)}°C</div>
            <div>Humidity: {weather.main.humidity}%</div>
            <div>Wind: {weather.wind.speed} m/s</div>
            <div>Pressure: {weather.main.pressure} hPa</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
