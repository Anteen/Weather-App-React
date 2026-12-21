import SavedLocation from "./SavedLocation"
import styles from './SavedLocation.module.css'

const SavedLocations = ({setQuery, savedCitiesWeather, unactivateSidebar, removeSavedCity}) => {
    
    return (
        <div className={styles.savedLocationsContainer}>
            {savedCitiesWeather.map((location) => {
                return (
                    <SavedLocation
                        key={`${location.coords.lat},${location.coords.lon}`}
                        removeSavedCity={removeSavedCity}
                        setQuery={setQuery}
                        location={location}
                        unactivateSidebar={unactivateSidebar}
                    />
                );
            })}
        </div>
    );
}
export default SavedLocations