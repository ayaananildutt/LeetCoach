import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Key, Bot } from 'lucide-react';

const Settings: React.FC = () => {
    const navigate = useNavigate();
    const [apiKey, setApiKey] = useState(localStorage.getItem('geminiApiKey') || '');
    const [model, setModel] = useState('gemini-1.5-flash');

    const handleSave = () => {
        localStorage.setItem('geminiApiKey', apiKey);
        navigate('/chat');
    };

    return (
        <div className="h-screen w-full bg-background text-foreground flex flex-col">
            <header className="p-4 border-b border-border flex items-center justify-between">
                <h1 className="font-bold text-lg">Settings</h1>
                <button onClick={() => navigate('/chat')} className="p-2 hover:bg-secondary rounded-full">
                    <ArrowLeft className="w-5 h-5" />
                </button>
            </header>

            <div className="p-6 space-y-6 flex-1">
                <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                        <Key className="w-4 h-4" /> Gemini API Key
                    </label>
                    <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        className="w-full bg-secondary text-foreground p-3 rounded-md border border-input focus:ring-1 focus:ring-primary outline-none"
                        placeholder="AIzaSy..."
                    />
                    <p className="text-xs text-muted-foreground">
                        Your key is stored locally on your device.
                    </p>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                        <Bot className="w-4 h-4" /> AI Model
                    </label>
                    <select
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="w-full bg-secondary text-foreground p-3 rounded-md border border-input focus:ring-1 focus:ring-primary outline-none"
                    >
                        <option value="gemini-1.5-flash">Gemini 1.5 Flash (Fastest)</option>
                        <option value="gemini-1.5-pro">Gemini 1.5 Pro (Smarter)</option>
                    </select>
                </div>
            </div>

            <div className="p-6 border-t border-border">
                <button
                    onClick={handleSave}
                    className="w-full bg-primary text-primary-foreground py-3 rounded-md font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
                >
                    <Save className="w-4 h-4" /> Save Changes
                </button>
            </div>
        </div>
    );
};

export default Settings;
