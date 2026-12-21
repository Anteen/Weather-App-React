import { Component } from 'react';
import ErrorScreen from './ErrorScreen';

// Catches rendering errors so the user sees a message instead of a blank page.
class ErrorBoundary extends Component {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return <ErrorScreen type="crash" onRetry={() => window.location.reload()} />;
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
