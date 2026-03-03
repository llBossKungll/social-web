import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

interface Props {
    children?: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (
                <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-24 h-24 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-6">
                        <AlertTriangle size={48} />
                    </div>
                    <h1 className="text-4xl font-black text-foreground uppercase tracking-tighter mb-4">CRITICAL SYSTEM ERROR</h1>
                    <p className="text-muted-foreground max-w-md mb-8">
                        The application encountered an unexpected error. Our engineers have been notified.
                    </p>
                    <div className="flex space-x-4">
                        <button
                            onClick={() => window.location.reload()}
                            className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-black text-sm uppercase flex items-center space-x-2 hover:bg-primary/90 transition-colors"
                        >
                            <RefreshCw size={18} />
                            <span>Reboot Terminal</span>
                        </button>
                        <button
                            onClick={() => window.location.href = '/'}
                            className="bg-accent text-foreground px-6 py-3 rounded-full font-black text-sm uppercase flex items-center space-x-2 hover:bg-accent/80 transition-colors"
                        >
                            <Home size={18} />
                            <span>Return to Base</span>
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
