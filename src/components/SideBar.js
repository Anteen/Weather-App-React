import styles from './SideBar.module.css'
import Search from './Search'
import MyLocation from './MyLocation'
import SavedLocations from './SavedLocations'

const SideBar = ({localWeather, activeSidebarClass, openModal, setQuery, unactivateSidebar, savedCitiesWeather, removeSavedCity, savedCitiesFailed, reloadSavedCities}) => {

    return (
        <nav className={activeSidebarClass}>
            <Search openModal={openModal} />
            <div className={styles.locationsContainer}>
                {localWeather.name && (
                    <MyLocation
                        setQuery={setQuery}
                        localWeather={localWeather}
                        unactivateSidebar={unactivateSidebar}
                    />
                )}
                {savedCitiesFailed && (
                    <p className={styles.savedCitiesError} role="status">
                        Could not load some saved cities.
                        <button onClick={reloadSavedCities}>Try again</button>
                    </p>
                )}
                {savedCitiesWeather && (
                    <SavedLocations
                        setQuery={setQuery}
                        savedCitiesWeather={savedCitiesWeather}
                        removeSavedCity={removeSavedCity}
                        unactivateSidebar={unactivateSidebar}
                    />
                )}
            </div>
        </nav>
    );
}

export default SideBar