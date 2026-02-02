
import React from 'react';
import { Shield } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Vault Error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-[#0f1115] text-white flex items-center justify-center p-4">
                    <div className="max-w-md w-full bg-[#161b22] border border-red-500/20 rounded-2xl p-8 text-center">
                        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Shield className="w-8 h-8 text-red-500" />
                        </div>
                        <h1 className="text-xl font-bold text-red-400 mb-2">Vault Integrity Alert</h1>
                        <p className="text-gray-400 text-sm mb-6">
                            A critical display error occurred. Your data is likely safe, but the interface failed to render.
                        </p>
                        <div className="bg-black/30 rounded p-3 mb-6 text-left max-h-32 overflow-auto">
                            <code className="text-xs text-red-300 font-mono">
                                {this.state.error?.toString()}
                            </code>
                        </div>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium transition-colors"
                        >
                            System Reboot
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
