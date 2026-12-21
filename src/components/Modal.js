import React from 'react';
import { useContext, useState } from 'react';
import { AsyncPaginate, reduceGroupedOptions } from 'react-select-async-paginate';
import { Context } from '../context';
import { searchCities } from '../services/cities';
import reactDom from 'react-dom';
import './Modal.css';
import ExitButton from '../assets/images/exit-button.svg';

const modalRootElement = document.querySelector('#modal');

const Modal = ({
    open,
    onClose,
    setQuery,
    activeSidebarClass,
    selectedCity,
    setSelectedCity,
    addSavedCity,
}) => {
    const { adaptiveChange } = useContext(Context);

    const [searchFailed, setSearchFailed] = useState(false);

    const handleOnChange = (searchData) => {
        setSelectedCity(searchData);
    };

    const loadCitiesList = async (inputValue, loadedOptions, { offset }) => {
        try {
            const { options, hasMore, nextOffset } = await searchCities(inputValue, offset);
            return { options, hasMore, additional: { offset: nextOffset } };
        } catch (err) {
            console.error(err);
            setSearchFailed(true);
            return { options: [], hasMore: false, additional: { offset } };
        }
    };

    const saveCity = () => {
        const { value, label, ...coords } = selectedCity;
        addSavedCity(coords);

        setQuery({
            lat: selectedCity.lat,
            lon: selectedCity.lon,
        });
    };

    const handleOnClick = () => {
        if (selectedCity !== '') {
            saveCity();
            onClose();
            adaptiveChange(activeSidebarClass);
        }
    };
    if (open) {
        return reactDom.createPortal(
            <div className="modal active" onClick={(e) => e.stopPropagation()}>
                <button className="closing-button" onClick={onClose}>
                    <img
                        src={ExitButton}
                        className="closing-svg"
                        alt="close menu"
                    />
                </button>
                <div className="modal__content">
                    <AsyncPaginate
                        placeholder="Search for a city or country..."
                        debounceTimeout={600}
                        value={selectedCity}
                        onChange={handleOnChange}
                        loadOptions={loadCitiesList}
                        additional={{ offset: 0 }}
                        // typing again after an error clears the cached empty result
                        cacheUniqs={[searchFailed]}
                        onInputChange={() => setSearchFailed(false)}
                        reduceOptions={reduceGroupedOptions}
                        noOptionsMessage={() =>
                            searchFailed
                                ? 'Could not load cities. Try again later.'
                                : 'Nothing found'
                        }
                    />
                </div>
                <button
                    className="modal__accept-button"
                    onClick={handleOnClick}
                >
                    OK
                </button>
            </div>,
            modalRootElement,
        );
    }

    return null;
};

export default Modal;
