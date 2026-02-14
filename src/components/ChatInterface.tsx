import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Trash2, Send, Bot, Clock, Cpu, Copy, Check, Terminal } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useLeetCodeData } from '../hooks/useLeetCodeData';

interface Message {
    id: string;
    role: 'user' | 'model';
    text: string;
    isCode?: boolean;
}

// --- UI HELPERS ---

const highlightCode = (code: string) => {
    const regex = /(\/\/.*)|(".*?")|\b(public|private|protected|class|static|void|int|double|float|char|boolean|new|return|if|else|for|while|do|switch|case|default|break|continue|import|package|try|catch|finally|this|super|extends|implements|true|false|null)\b|\b(\d+)\b/g;
    const parts = code.split(regex).filter(part => part !== undefined && part !== '');

    return parts.map((part, index) => {
        if (part.trim().startsWith('//')) return <span key={index} className="text-[#8b949e]">{part}</span>;
        if (part.startsWith('"') || part.startsWith("'")) return <span key={index} className="text-[#a5d6ff]">{part}</span>;
        if (/^(public|private|protected|class|static|void|int|double|float|char|boolean|new|return|if|else|for|while|do|switch|case|default|break|continue|import|package|try|catch|finally|this|super|extends|implements|true|false|null)$/.test(part)) {
            return <span key={index} className="text-[#ff7b72]">{part}</span>;
        }
        if (/^\d+$/.test(part)) return <span key={index} className="text-[#79c0ff]">{part}</span>;
        return <span key={index} className="text-[#e6edf3]">{part}</span>;
    });
};

const formatInline = (text: string): React.ReactNode => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
            return <strong key={index} className="font-bold text-white">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('P') && part.endsWith('*') && part.length >= 2) {
            return <em key={index} className="italic text-gray-300">{part.slice(1, -1)}</em>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
            return <code key={index} className="font-mono text-xs bg-[#2d333b] text-[#a5d6ff] px-1 py-0.5 rounded border border-[#3b4754]">{part.slice(1, -1)}</code>;
        }
        return part;
    });
};

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
    const lines = content.split('\n');
    const nodes: React.ReactNode[] = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.startsWith('### ')) {
            nodes.push(<h3 key={i} className="text-sm font-bold mt-3 mb-1 text-white">{formatInline(line.slice(4))}</h3>);
            continue;
        }
        if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
            nodes.push(
                <div key={i} className="flex gap-2 ml-1 mt-1">
                    <span className="text-[#137fec] font-bold">•</span>
                    <span className="flex-1">{formatInline(line.replace(/^[-*]\s+/, ''))}</span>
                </div>
            );
            continue;
        }
        if (/^\d+\.\s/.test(line.trim())) {
            const match = line.match(/^(\d+\.)\s+(.*)/);
            if (match) {
                nodes.push(
                    <div key={i} className="flex gap-2 ml-1 mt-1">
                        <span className="text-[#137fec] font-mono text-xs pt-0.5 select-none">{match[1]}</span>
                        <span className="flex-1">{formatInline(match[2])}</span>
                    </div>
                );
                continue;
            }
        }
        if (line.trim() === '') {
            nodes.push(<div key={i} className="h-2" />);
            continue;
        }
        nodes.push(<div key={i} className="whitespace-pre-wrap">{formatInline(line)}</div>);
    }
    return <div className="space-y-0.5 text-[14px] leading-relaxed">{nodes}</div>;
};

const CodeBlock: React.FC<{ code: string }> = ({ code }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) { console.error("Failed to copy", err); }
    };

    return (
        <div className="mt-3 w-full rounded-lg overflow-hidden border border-[#3b4754] bg-[#0d1117] shadow-lg">
            <div className="flex items-center justify-between px-3 py-2 bg-[#161b22] border-b border-[#3b4754]">
                <div className="flex items-center gap-3">
                    <div className="flex gap-1.5 opacity-70">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]"></div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#8b949e] font-mono border-l border-[#3b4754] pl-3 ml-1">
                        <Terminal size={12} />
                        <span>Code</span>
                    </div>
                </div>
                <button onClick={handleCopy} className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-[#283039] text-xs font-medium text-[#8b949e] hover:text-white transition-colors group">
                    {copied ? <><Check size={12} className="text-green-500" /><span className="text-green-500">Copied</span></> : <><Copy size={12} className="group-hover:text-white" /><span>Copy Code</span></>}
                </button>
            </div>
            <div className="p-4 overflow-x-auto bg-[#0d1117]">
                <pre className="font-mono text-[13px] leading-6 tab-4"><code>{highlightCode(code)}</code></pre>
            </div>
        </div>
    );
};

// --- MAIN COMPONENT ---

const ChatInterface: React.FC = () => {
    const navigate = useNavigate();
    const { problemTitle, difficulty, problemDescription, userCode, isLoading: isContextLoading } = useLeetCodeData();

    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const savedMessages = localStorage.getItem('leetCoach_chatHistory');
        if (savedMessages) {
            setMessages(JSON.parse(savedMessages));
        } else {
            setMessages([{
                id: 'init',
                role: 'model',
                text: "I'm connected to the page. Ask me for a hint!",
                isCode: false
            }]);
        }
    }, []);

    useEffect(() => {
        if (messages.length > 0) {
            localStorage.setItem('leetCoach_chatHistory', JSON.stringify(messages));
        }
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    useEffect(() => { scrollToBottom(); }, [messages, isLoading]);

    const handleClearChat = () => {
        setMessages([]);
        localStorage.removeItem('leetCoach_chatHistory');
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const apiKey = localStorage.getItem('geminiApiKey');
            if (!apiKey) throw new Error("API Key missing. Go to settings.");

            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const prompt = `
        You are an expert Coding Tutor.
        CONTEXT:
        Problem: ${problemTitle} (${difficulty})
        Description: ${problemDescription}
        User Code: ${userCode}
        
        Question: ${userMsg.text}
        
        Provide a helpful, concise hint. Use Markdown. If showing code, separate it with newlines.
      `;

            const result = await model.generateContent(prompt);
            const responseText = result.response.text();

            setIsLoading(false);

            const aiMsgId = (Date.now() + 1).toString();
            setMessages(prev => [...prev, { id: aiMsgId, role: 'model', text: '', isCode: responseText.includes('```') || responseText.includes('class ') }]);

            let charIndex = 0;
            const streamInterval = setInterval(() => {
                charIndex += 5;
                if (charIndex <= responseText.length) {
                    setMessages(prev => prev.map(msg =>
                        msg.id === aiMsgId ? { ...msg, text: responseText.slice(0, charIndex) } : msg
                    ));
                } else {
                    setMessages(prev => prev.map(msg =>
                        msg.id === aiMsgId ? { ...msg, text: responseText } : msg
                    ));
                    clearInterval(streamInterval);
                }
            }, 10);

        } catch (error) {
            setIsLoading(false);
            const errorMessage = error instanceof Error ? error.message : "Unknown error";
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'model',
                text: "Error: " + errorMessage,
                isCode: false
            }]);
        }
    };

    const renderMessageContent = (text: string, _isCode: boolean) => {
        if (text.includes('```')) {
            const parts = text.split(/```\w*\n?/);
            return (
                <div className="w-full">
                    <MarkdownRenderer content={parts[0]} />
                    {parts[1] && <CodeBlock code={parts[1]} />}
                    {parts[2] && <MarkdownRenderer content={parts[2]} />}
                </div>
            );
        }
        return <MarkdownRenderer content={text} />;
    };

    return (
        <div className="flex h-screen w-full flex-col bg-[#101922] overflow-hidden">
            <header className="flex flex-col border-b border-[#283039] bg-[#101922] z-10 shrink-0">
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                        <div className="size-6 text-[#137fec]">
                            <svg fill="none" viewBox="0 0 48 48" xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)">
                                <path clipRule="evenodd" d="M24 18.4228L42 11.475V34.3663C42 34.7796 41.7457 35.1504 41.3601 35.2992L24 42V18.4228Z" fill="currentColor" fillRule="evenodd"></path>
                                <path clipRule="evenodd" d="M24 8.18819L33.4123 11.574L24 15.2071L14.5877 11.574L24 8.18819ZM9 15.8487L21 20.4805V37.6263L9 32.9945V15.8487ZM27 37.6263V20.4805L39 15.8487V32.9945L27 37.6263ZM25.354 2.29885C24.4788 1.98402 23.5212 1.98402 22.646 2.29885L4.98454 8.65208C3.7939 9.08038 3 10.2097 3 11.475V34.3663C3 36.0196 4.01719 37.5026 5.55962 38.098L22.9197 44.7987C23.6149 45.0671 24.3851 45.0671 25.0803 44.7987L42.4404 38.098C43.9828 37.5026 45 36.0196 45 34.3663V11.475C45 10.2097 44.2061 9.08038 43.0155 8.65208L25.354 2.29885Z" fill="currentColor" fillRule="evenodd"></path>
                            </svg>
                        </div>
                        <h2 className="text-white text-base font-bold leading-tight truncate max-w-[150px]">
                            {isContextLoading ? "Scanning..." : problemTitle}
                        </h2>
                        {problemTitle !== 'Waiting for LeetCode...' && (
                            <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-500 text-[10px] font-bold uppercase tracking-wider">
                                {difficulty || "Easy"}
                            </span>
                        )}
                    </div>
                    <div className="flex gap-1">
                        <button onClick={handleClearChat} className="p-1.5 hover:bg-[#283039] rounded transition-colors text-white">
                            <Trash2 size={18} />
                        </button>
                        <button onClick={() => navigate('/settings')} className="p-1.5 hover:bg-[#283039] rounded transition-colors text-white">
                            <Settings size={18} />
                        </button>
                    </div>
                </div>

                {problemTitle !== 'Waiting for LeetCode...' && (
                    <div className="flex gap-2 px-4 pb-3">
                        <div className="flex h-6 shrink-0 items-center justify-center gap-x-1 rounded bg-[#283039] px-2">
                            <Clock size={14} className="text-[#137fec]" />
                            <p className="text-white text-[11px] font-medium">Time: O(?)</p>
                        </div>
                        <div className="flex h-6 shrink-0 items-center justify-center gap-x-1 rounded bg-[#283039] px-2">
                            <Cpu size={14} className="text-[#137fec]" />
                            <p className="text-white text-[11px] font-medium">Space: O(?)</p>
                        </div>
                    </div>
                )}
            </header>

            <main className="flex-1 overflow-y-auto p-4 space-y-6">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && (
                            <div className="bg-[#137fec]/20 rounded-full w-8 h-8 shrink-0 flex items-center justify-center">
                                <Bot size={18} className="text-[#137fec]" />
                            </div>
                        )}

                        <div className={`flex flex-col gap-1 max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <p className="text-[#9dabb9] text-[11px] font-normal px-1">
                                {msg.role === 'user' ? 'You' : 'LeetCoach'}
                            </p>
                            <div className={`text-[14px] font-normal leading-relaxed rounded-xl px-4 py-3 ${msg.role === 'user' ? 'bg-[#137fec] text-white rounded-tr-sm' : 'bg-[#283039] text-white rounded-tl-sm w-full'}`}>
                                {renderMessageContent(msg.text, msg.isCode || false)}
                            </div>
                        </div>

                        {msg.role === 'user' && (
                            <div className="bg-gray-600 rounded-full w-8 h-8 shrink-0 overflow-hidden">
                                <div className="w-full h-full bg-gradient-to-tr from-gray-500 to-gray-400"></div>
                            </div>
                        )}
                    </div>
                ))}

                {isLoading && (
                    <div className="flex items-start gap-2.5 animate-pulse">
                        <div className="bg-[#137fec]/10 rounded-full w-8 h-8 shrink-0 flex items-center justify-center">
                            <Bot size={18} className="text-[#137fec]/60" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="flex gap-1.5 px-4 py-3 bg-[#283039]/50 rounded-xl rounded-tl-sm items-center h-[46px]">
                                <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </main>

            <footer className="p-4 border-t border-[#283039] bg-[#101922] shrink-0">
                <div className="relative flex items-end gap-2 bg-[#283039] rounded-xl p-2 border border-transparent focus-within:border-[#137fec] focus-within:bg-[#1c2127] focus-within:shadow-[0_0_15px_rgba(19,127,236,0.15)] transition-all duration-200">
                    <textarea
                        className="flex-1 bg-transparent border-none text-white text-[14px] focus:ring-0 resize-none max-h-32 py-2 px-2 placeholder-[#9dabb9] outline-none"
                        placeholder="Type a message..."
                        rows={1}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                    ></textarea>
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="bg-[#137fec] hover:bg-[#137fec]/80 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg p-2 transition-colors flex items-center justify-center h-9 w-9"
                    >
                        <Send size={18} fill="currentColor" />
                    </button>
                </div>
                <div className="mt-2 text-center">
                    <p className="text-[10px] text-[#9dabb9]">LeetCoach may provide incorrect technical advice.</p>
                </div>
            </footer>
        </div>
    );
};

export default ChatInterface;
