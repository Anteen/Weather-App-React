import styles from './Preloader.module.css';

const rays = [0, 45, 90, 135, 180, 225, 270, 315];

const Preloader = () => (
    <div className={styles.preloader} role="status" aria-label="Loading weather">
        <svg className={styles.icon} viewBox="0 0 120 100" aria-hidden="true">
            <g className={styles.sun}>
                <circle cx="76" cy="38" r="15" />
                {rays.map((angle) => (
                    <line
                        key={angle}
                        x1="76"
                        y1="16"
                        x2="76"
                        y2="9"
                        transform={`rotate(${angle} 76 38)`}
                    />
                ))}
            </g>
            <path
                className={styles.cloud}
                d="M34 84a18 18 0 0 1-2-35.9A24 24 0 0 1 78 52a16 16 0 0 1 4 32z"
            />
        </svg>
    </div>
);

export default Preloader;
