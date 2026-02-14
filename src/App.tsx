import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Welcome from './components/Welcome';
import ChatInterface from './components/ChatInterface';
import Settings from './components/Settings';

function App() {
    const apiKey = localStorage.getItem('geminiApiKey');

    return (
        <Router>
            <Routes>
                <Route path="/" element={apiKey ? <Navigate to="/chat" /> : <Welcome />} />
                <Route path="/chat" element={<ChatInterface />} />
                <Route path="/settings" element={<Settings />} />
            </Routes>
        </Router>
    );
}

export default App;
