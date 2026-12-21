import styles from './ErrorScreen.module.css';

const errors = {
    network: {
        icon: '📡',
        title: 'No connection',
        text: 'Check your internet connection and try again.',
    },
    timeout: {
        icon: '⏳',
        title: 'This is taking too long',
        text: 'The weather service is not responding. Try again in a moment.',
    },
    limit: {
        icon: '🚦',
        title: 'Too many requests',
        text: 'Wait a minute and try again.',
    },
    crash: {
        icon: '🌪️',
        title: 'The app has crashed',
        text: 'Reload the page to continue.',
    },
    server: {
        icon: '⛈️',
        title: 'Something went wrong',
        text: 'We could not load the weather. Try again later.',
    },
};

const ErrorScreen = ({ type, onRetry, onBack }) => {
    const { icon, title, text } = errors[type] || errors.server;

    return (
        <main className={styles.errorScreen} role="alert">
            <span className={styles.icon} aria-hidden="true">{icon}</span>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.text}>{text}</p>
            <div className={styles.buttons}>
                <button className={styles.retryButton} onClick={onRetry}>
                    Try again
                </button>
                {onBack && (
                    <button className={styles.backButton} onClick={onBack}>
                        Back
                    </button>
                )}
            </div>
        </main>
    );
};

export default ErrorScreen;
