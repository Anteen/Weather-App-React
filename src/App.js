import { useEffect, useState } from 'react';
import { Context } from './context';
import './App.css';
import sidebarStyles from './components/SideBar.module.css' 
import containerStyles from './components/ContainerWithData.module.css'
import ContainerWithData from './components/ContainerWithData.js';
import Modal from './components/Modal';
import formatedWeatherData from './services/api';
import Preloader from './components/Preloader';
import ErrorScreen from './components/ErrorScreen';
import constants from '../src/constants/constants'
const { Paris, units } = constants

const isSameCity = (a, b) => a.lat === b.lat && a.lon === b.lon;

const loadSavedCities = () => {
    try {
        const cities = JSON.parse(localStorage.getItem('savedLocationCoords')) || [];
        return cities.filter(
            (city, index) =>
                city.lat && city.lon && cities.findIndex((c) => isSameCity(c, city)) === index,
        );
    } catch (err) {
        console.error('Saved cities are corrupted, starting with an empty list', err);
        return [];
    }
};

const App = () => {
    const [active, setActive] = useState(false);
    const [activeSidebarClass, setActiveSidebarClass] = useState(sidebarStyles.sidebarWrapper);
    const [burgerButtonClass, setBurgerButtonClass] = useState(containerStyles.burgerButton)

    const change = () => {
        if (activeSidebarClass === sidebarStyles.sidebarWrapper) {
            setActiveSidebarClass(`${sidebarStyles.sidebarWrapper} ${sidebarStyles.sidebarWrapperActive}`);
            setBurgerButtonClass(containerStyles.burgerButtonActive)
        } else if (activeSidebarClass === `${sidebarStyles.sidebarWrapper} ${sidebarStyles.sidebarWrapperActive}`) {
            setActiveSidebarClass(sidebarStyles.sidebarWrapper);
            setBurgerButtonClass(containerStyles.burgerButton)
        }
    };
    const adaptiveChange = () => {
        if (activeSidebarClass === `${sidebarStyles.sidebarWrapper} ${sidebarStyles.sidebarWrapperActive}`) {
            setActiveSidebarClass(sidebarStyles.sidebarWrapper);
        }
    };


    const [localQuery, setLocalQuery] = useState(null);
    const [query, setQuery] = useState(Paris);
    const [localWeather, setLocalWeather] = useState({});
    const [selectedCity, setSelectedCity] = useState('');
    const [weather, setWeather] = useState(null);
    const [savedLocationCoords, setSavedLocationCoords] = useState(loadSavedCities);
    const [savedCitiesWeather, setSavedCitiesWeather] = useState([]);
    const [savedCitiesFailed, setSavedCitiesFailed] = useState(false);
    const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
    const [errorType, setErrorType] = useState(null);

    useEffect(() => {
        // no geolocation: keep showing the default city
        navigator.geolocation?.getCurrentPosition((position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            setLocalQuery({ lat, lon });
            setQuery({ lat, lon });
        }, (err) => console.warn('Geolocation is unavailable:', err.message));
    }, []);

    useEffect(() => {
        if (localQuery !== null) {
            const fetchWeather = async () => {
                const data = await formatedWeatherData({...localQuery, units});
                setLocalWeather(data);
            };
            fetchWeather().catch(console.error);
        }
    }, [localQuery]);

    useEffect(() => {
        let isCurrent = true;
        const fetchWeather = async () => {
            setStatus('loading');
            try {
                const data = await formatedWeatherData({ ...query, units });
                if (!isCurrent) return;
                setWeather(data);
                setStatus('success');
            } catch (err) {
                if (!isCurrent) return;
                console.error(err);
                setErrorType(err.type);
                setStatus('error');
            }
        };
        fetchWeather();
        return () => { isCurrent = false };
    }, [query]);

    useEffect (() => {
        let isCurrent = true
        const fetchWeather = async () => {
          const results = await Promise.allSettled(savedLocationCoords.map(async (location) => {
              const data = await formatedWeatherData({...location, units})
              return {...data, coords: location}
          }))
          if (!isCurrent) return
          setSavedCitiesFailed(results.some((r) => r.status === 'rejected'))
          setSavedCitiesWeather(results.filter((r) => r.status === 'fulfilled').map((r) => r.value))
        }
        localStorage.setItem('savedLocationCoords', JSON.stringify(savedLocationCoords))
        fetchWeather()
        return () => { isCurrent = false }
    }, [savedLocationCoords])

    const addSavedCity = (city) => {
        setSavedLocationCoords((cities) =>
            cities.some((c) => isSameCity(c, city)) ? cities : [...cities, city],
        );
    };

    const removeSavedCity = (city) => {
        setSavedLocationCoords((cities) => cities.filter((c) => !isSameCity(c, city)));
        setSavedCitiesWeather((cities) => cities.filter((c) => !isSameCity(c.coords, city)));
    };

    if (status === 'error') {
        return (
            <ErrorScreen
                type={errorType}
                onRetry={() => setQuery({ ...query })}
                onBack={weather ? () => setStatus('success') : null}
            />
        );
    }

    if (!weather) {
        return (
            <div className="loader-screen">
                <Preloader />
            </div>
        );
    }

    return (
        <Context.Provider
            value={{
                change,
                adaptiveChange,
            }}
        >
            <div className="App">
                {status === 'loading' && (
                    <div className="loader-screen loader-overlay">
                        <Preloader />
                    </div>
                )}
                <ContainerWithData
                    setQuery={setQuery}
                    savedCitiesWeather={savedCitiesWeather}
                    removeSavedCity={removeSavedCity}
                    savedCitiesFailed={savedCitiesFailed}
                    reloadSavedCities={() => setSavedLocationCoords((cities) => [...cities])}
                    weather={weather}
                    openModal={setActive}
                    localWeather={localWeather}
                    activeSidebarClass={activeSidebarClass}
                    burgerButtonClass={burgerButtonClass}
                    onClose={() => setActive(false)}

                />
                <Modal
                    open={active}
                    onClose={() => setActive(false)}
                    setQuery={setQuery}
                    activeSidebarClass={activeSidebarClass}
                    selectedCity={selectedCity}
                    setSelectedCity={setSelectedCity}
                    addSavedCity={addSavedCity}
                />
            </div>
        </Context.Provider>
    );
}

export default App;
