import styles from './Cards.module.css'
import { formatToLocalTime } from '../../services/api';
import SunMax from '../../assets/images/webp/sun-max.webp';
import Humidity from '../../assets/images/webp/humidity.webp';
import Sunrise from '../../assets/images/webp/sunrise.webp';
import FeelsLike from '../../assets/images/webp/thermometer.webp';
import Wind from '../../assets/images/webp/wind.webp';
import visibility from '../../assets/images/webp/eye.webp';
import sunriseVector from '../../assets/images/webp/sunrise-vector.webp';
import sunriseEllipse from '../../assets/images/webp/ellipse.webp';
import Compas from '../../assets/images/webp/compas.webp';

const uvLevel = (uv) => {
    if (uv < 3) return 'Low';
    if (uv < 6) return 'Moderate';
    if (uv < 8) return 'High';
    if (uv < 11) return 'Very high';
    return 'Extreme';
};

const feelsLikeText = (temp, feelsLike) => {
    const diff = Math.round(feelsLike) - Math.round(temp);
    if (Math.abs(diff) <= 1) return 'Similar to the actual temperature';
    return diff < 0
        ? 'Colder than the actual temperature'
        : 'Warmer than the actual temperature';
};

const visibilityText = (meters) => {
    if (meters >= 10000) return 'Visibility is good';
    if (meters >= 4000) return 'Visibility is moderate';
    return 'Visibility is poor';
};

const Cards = ({ weather }) => {
    const [hourly] = weather.hourly;

    const [today] = weather.daily;
    const localTime = (secs) =>
        formatToLocalTime(secs, weather.timezone, 'h:mm a');

    return (
        <div className={styles.cardContainer}>
            <div className={styles.cardWrapper}>
                <div className={styles.header}>
                    <img src={SunMax} alt='sunMax'/>
                    <p className={styles.title}>uv-index</p>
                </div>
                <p className={styles.degree}>{Math.round(hourly.uv)}</p>
                <p className={styles.subtitle}>{uvLevel(Math.round(hourly.uv))}</p>
                <div className={styles.uvScale}>
                    <span
                        className={styles.uvMarker}
                        style={{ left: `${Math.min(hourly.uv / 11, 1) * 100}%` }}
                    />
                </div>
                <p className={styles.description}>
                    Today's peak: {Math.round(today.uvMax)}
                </p>
            </div>
            <div className={styles.cardWrapper}>
                <div className={styles.header}>
                    <img src={Sunrise} alt='sunrise'/>
                    <p className={styles.title}>sunrise</p>
                </div>
                <p className={styles.degree}>{localTime(weather.sunrise)}</p>
                <div className={styles.imgWrapper}>
                    <img src={sunriseVector} className={styles.sunriseVector} alt='sunrise'/>
                    <img src={sunriseEllipse} className={styles.sunriseEllipse} alt='sunrise'/>
                </div>
                <p className={styles.description}>
                    Sunset: {localTime(weather.sunset)}
                </p>
            </div>
            <div className={styles.cardWrapper}>
                <div className={styles.header}>
                    <img src={Wind} alt='Wind'/>
                    <p className={styles.title}>wind</p>
                </div>
                <div className={styles.speedWrapper}>
                    <img src={Compas} className={styles.compasWrapper} alt='Compas'/>
                    <div className={styles.speedText}>
                        <p className={styles.speedTitle}>
                            {Math.round(weather.speed)}
                        </p>
                        <p className={styles.speedSubtitle}>m/s</p>
                    </div>
                </div>
            </div>
            <div className={styles.cardWrapper}>
                <div className={styles.header}>
                    <img src={FeelsLike} alt='FeelsLike'/>
                    <p className={styles.title}>feels like</p>
                </div>
                <p className={styles.degree}>
                    {Math.round(weather.feels_like)}°
                </p>
                <h3 className={styles.description}>
                    {feelsLikeText(weather.temp, weather.feels_like)}
                </h3>
            </div>
            <div className={styles.cardWrapper}>
                <div className={styles.header}>
                    <img src={Humidity} alt='Humidity'/>
                    <p className={styles.title}>humidity</p>
                </div>
                <p className={styles.degree}>{weather.humidity}%</p>
                <p className={styles.description}>
                    The dew point is {Math.round(hourly.dewPoint)}° right now.
                </p>
            </div>
            <div className={styles.cardWrapper}>
                <div className={styles.header}>
                    <img src={visibility} alt='visibility'/>
                    <p className={styles.title}>visibility</p>
                </div>
                <p className={styles.degree}>
                    {weather.visibility / 1000} KM
                </p>
                <h3 className={styles.description}>
                    {visibilityText(weather.visibility)}
                </h3>
            </div>
        </div>
    );
};

export default Cards;
