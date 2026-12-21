import styles from './ForecastHours.module.css';
import HourItems from './HourItems';

const ForecastHours = ({ items, summary }) => {
    
    return (
        <div className={styles.forecastHoursWrapper}>
            <div className={styles.descriptionWrapper}>
                <h2 className={styles.description}>
                    {summary}
                </h2>
            </div>
            <div className={styles.hoursWrapper}>
                {items.map((item, index) => {
                    return (
                        <HourItems
                            key={index}
                            time={items.title}
                            temp={items.temp}
                            icons={items.icon}
                            {...item}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default ForecastHours;
