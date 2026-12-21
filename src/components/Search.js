import styles from './SideBar.module.css';
import search from '../assets/images/Vector.svg';

const Search = ({ openModal }) => {
    return (
        <button className={styles.searchButton} onClick={() => openModal(true)}>
            <img src={search} className={styles.searchIcon} alt='search' /> 
            Search for a city or country
        </button>
    );
};

export default Search;
