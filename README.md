# Weather App

A weather app built with React: current conditions, hourly and 8-day forecasts, and a list of saved cities.

**[Live demo](https://anteen.github.io/Weather-App-React/)**

![Weather App screenshot](docs/screenshot.png)

## Features

- Weather for your current location (with permission) or any city, found by city or country name
- Hourly forecast with a short summary, and an 8-day forecast
- UV index, sunrise and sunset, wind speed, "feels like" temperature, humidity and visibility
- Saved cities, kept in `localStorage`
- Video background that changes with the weather
- Responsive layout for desktop and mobile

## Tech stack

React 18, CSS Modules, Luxon, react-select-async-paginate, Create React App

## Data sources

- [OpenWeather](https://openweathermap.org/current): current weather
- [Open-Meteo](https://open-meteo.com/): hourly and daily forecasts
- [GeoDB Cities](https://rapidapi.com/wirefreethought/api/geodb-cities): city search

## Run locally

```bash
npm install
npm start
```

The app opens at http://localhost:3000/Weather-App-React/.
