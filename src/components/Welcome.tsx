import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Key, ArrowRight } from 'lucide-react';

const Welcome: React.FC = () => {
    const [apiKey, setApiKey] = useState('');
    const navigate = useNavigate();

    const handleConnect = () => {
        if (apiKey.trim()) {
            localStorage.setItem('geminiApiKey', apiKey);
            navigate('/chat');
        }
    };

    return (
        <div className="h-screen w-full flex flex-col items-center justify-center bg-background text-foreground p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Key className="w-8 h-8 text-primary" />
            </div>

            <div>
                <h1 className="text-2xl font-bold mb-2">Welcome to LeetCoach</h1>
                <p className="text-muted-foreground text-sm">
                    Your AI-powered coding companion. Connect your Gemini API key to get started.
                </p>
            </div>

            <div className="w-full max-w-xs space-y-4">
                <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Enter Gemini API Key"
                    className="w-full bg-secondary p-3 rounded-md text-sm border border-input focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                    onClick={handleConnect}
                    disabled={!apiKey.trim()}
                    className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                    Connect <ArrowRight className="w-4 h-4" />
                </button>
            </div>

            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
                Get an API Key here
            </a>
        </div>
    );
};

export default Welcome;
