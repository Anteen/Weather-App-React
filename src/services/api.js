import { DateTime } from 'luxon';

const API_KEY = 'e9a837ec3ec3387c7e8c784e48d8f256';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const NINJA_KEY = 'YcqhtmasumdFVSQXNRmsgg==Jz6pz7fn9l5nez3e';

export const geoApi = {
    method: 'GET',
    headers: {
        'X-RapidAPI-Key': '343b8a7074msh6ebdaf451332a0ep12e423jsn77c3312e4d15',
        'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com',
    },
};
export const GEO_API_URL = 'https://wft-geo-db.p.rapidapi.com/v1/geo';

export const ninjaApi = {
    method: 'GET',
    headers: { 'X-Api-Key': NINJA_KEY },
    contentType: 'application/json',
};
export const NINJA_API_URL = 'https://api.api-ninjas.com/v1/city';

const REQUEST_TIMEOUT = 10000;

// type: 'network' | 'timeout' | 'limit' | 'server'
class ApiError extends Error {
    constructor(type, message) {
        super(message);
        this.name = 'ApiError';
        this.type = type;
    }
}

const fetchJson = async (baseUrl, params) => {
    const url = new URL(baseUrl);
    url.search = new URLSearchParams(params);

    let response;
    try {
        response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT) });
    } catch (err) {
        throw new ApiError(err.name === 'TimeoutError' ? 'timeout' : 'network', err.message);
    }

    if (!response.ok) {
        throw new ApiError(
            response.status === 429 ? 'limit' : 'server',
            `${url.hostname}${url.pathname}: ${response.status}`,
        );
    }
    return response.json();
};

const getCurrentWeather = (searchParams) =>
    fetchJson(`${BASE_URL}/weather`, { ...searchParams, appid: API_KEY });

// OpenWeather closed the free One Call 2.5 endpoint, so the forecast comes from Open-Meteo.
const getForecast = ({ lat, lon, units }) =>
    fetchJson(FORECAST_URL, {
        latitude: lat,
        longitude: lon,
        timezone: 'auto',
        timeformat: 'unixtime',
        temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
        forecast_days: 8,
        forecast_hours: 10,
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max',
        hourly: 'temperature_2m,dew_point_2m,uv_index,weather_code,is_day',
    });

// WMO weather codes (Open-Meteo) -> OpenWeather icon names
const iconFromWmoCode = (code, isDay = true) => {
    let icon = '04';
    if (code <= 1) icon = '01';
    else if (code === 2) icon = '02';
    else if (code === 3) icon = '04';
    else if (code <= 48) icon = '50';
    else if (code <= 57) icon = '09';
    else if (code <= 67) icon = '10';
    else if (code <= 77) icon = '13';
    else if (code <= 82) icon = '09';
    else if (code <= 86) icon = '13';
    else icon = '11';
    return `${icon}${isDay ? 'd' : 'n'}`;
};

const formatCurrentWeather = (data) => {
    const {
        coord: { lat, lon },
        main: { temp, feels_like, humidity },
        visibility,
        name,
        dt,
        sys: { country, sunrise, sunset },
        weather,
        wind: { speed, deg },
    } = data;

    const { main: details, icon } = weather[0];

    return {
        lat,
        lon,
        temp,
        feels_like,
        humidity,
        visibility,
        name,
        dt,
        country,
        sunrise,
        sunset,
        details,
        icon,
        speed,
        deg,
    };
};

const conditionFromWmoCode = (code) => {
    if (code <= 1) return 'Clear skies';
    if (code === 2) return 'Partly cloudy';
    if (code === 3) return 'Cloudy';
    if (code <= 48) return 'Fog';
    if (code <= 57) return 'Drizzle';
    if (code <= 67) return 'Rain';
    if (code <= 77) return 'Snow';
    if (code <= 82) return 'Rain showers';
    if (code <= 86) return 'Snow showers';
    return 'Thunderstorm';
};

// "Cloudy until 6PM, then drizzle."
const summarizeHours = (hours) => {
    const [now] = hours;
    const change = hours.find((hour) => hour.condition !== now.condition);
    return change
        ? `${now.condition} until ${change.shortTime}, then ${change.condition.toLowerCase()}.`
        : `${now.condition} for the next ${hours.length} hours.`;
};

const formatForecastWeather = ({ timezone, daily, hourly }) => {
    const days = daily.time.map((time, i) => ({
        title: formatToLocalTime(time, timezone, 'ccc'),
        tempMin: daily.temperature_2m_min[i],
        tempMax: daily.temperature_2m_max[i],
        tempDay: daily.temperature_2m_max[i],
        tempNight: daily.temperature_2m_min[i],
        temp: daily.temperature_2m_max[i],
        uvMax: daily.uv_index_max[i],
        icon: iconFromWmoCode(daily.weather_code[i]),
    }));
    const hours = hourly.time.map((time, i) => ({
        title: formatToLocalTime(time, timezone, 'hh:mm a'),
        shortTime: formatToLocalTime(time, timezone, 'ha'),
        condition: conditionFromWmoCode(hourly.weather_code[i]),
        temp: hourly.temperature_2m[i],
        uv: hourly.uv_index[i],
        dewPoint: hourly.dew_point_2m[i],
        icon: iconFromWmoCode(hourly.weather_code[i], hourly.is_day[i] === 1),
    }));

    return {
        timezone,
        daily: days,
        hourly: hours,
        hourlySummary: summarizeHours(hours),
    };
};

const formatedWeatherData = async (searchParams) => {
    const [current, forecast] = await Promise.all([
        getCurrentWeather(searchParams).then(formatCurrentWeather),
        getForecast(searchParams).then(formatForecastWeather),
    ]);

    return { ...current, ...forecast };
};

const iconFromUrl = (code) => `https://openweathermap.org/img/wn/${code}.png`;

const formatToLocalTime = (
    secs,
    zone,
    format = "cccc, dd LLL yyyy | Local Time: 'hh:mm a",
) => DateTime.fromSeconds(secs).setZone(zone).toFormat(format);
export default formatedWeatherData;

export { iconFromUrl, formatToLocalTime };
