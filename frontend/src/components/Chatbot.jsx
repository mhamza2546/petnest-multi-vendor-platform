import React, { useState, useEffect, useRef } from 'react';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hi there! 🐾 I'm your PetNest AI Assistant. Ask me anything about pet care, food, adoption, or appointments!", isBot: true }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input.trim();
        setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch(`${API_BASE}/chatbot`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg })
            });

            const data = await response.json();
            
            if (!response.ok) {
                // Display the exact error from the backend (which shows Google API error)
                setMessages(prev => [...prev, { text: `API Error: ${data.reply}`, isBot: true }]);
            } else {
                setMessages(prev => [...prev, { text: data.reply, isBot: true }]);
            }

        } catch (error) {
            setMessages(prev => [...prev, {
                text: "Server connection failed. Is the backend running? 🐾",
                isBot: true
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 1050 }}>
            {isOpen && (
                <div
                    className="glass-effect shadow-lg mb-3 animate-on-load d-flex flex-column"
                    style={{
                        width: '350px', height: '480px',
                        overflow: 'hidden',
                        background: '#ffffff',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: '18px'
                    }}>

                    <div className="p-3 text-white d-flex justify-content-between align-items-center" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)' }}>
                        <div className="d-flex align-items-center gap-2">
                            <i className="fa-solid fa-robot fs-4"></i>
                            <div>
                                <h6 className="mb-0 fw-bold">PetNest AI</h6>
                                <small style={{ fontSize: '0.75rem', opacity: 0.9 }}>
                                    <span style={{ display: 'inline-block', width: '8px', height: '8px', background: '#00ff88', borderRadius: '50%', marginRight: '4px' }}></span>
                                    Online & ready to help
                                </small>
                            </div>
                        </div>
                        <button className="btn btn-sm text-white shadow-none border-0" onClick={() => setIsOpen(false)}>
                            <i className="fa-solid fa-times fs-5"></i>
                        </button>
                    </div>

                    <div className="flex-grow-1 p-3" style={{ overflowY: 'auto', background: '#F9F9F9' }}>
                        {messages.map((msg, index) => (
                            <div key={index} className={`d-flex mb-3 ${msg.isBot ? 'justify-content-start' : 'justify-content-end'}`}>
                                {msg.isBot && <div className="me-2" style={{ color: 'var(--primary)', marginTop: '2px' }}><i className="fa-solid fa-paw"></i></div>}
                                <div
                                    className="p-2 px-3 rounded-4 shadow-sm"
                                    style={{
                                        maxWidth: '85%',
                                        fontSize: '0.9rem',
                                        background: msg.isBot ? '#ffffff' : 'var(--primary)',
                                        color: msg.isBot ? (msg.text.includes('API Error') ? '#dc3545' : 'var(--text-dark)') : '#ffffff',
                                        borderBottomLeftRadius: msg.isBot ? '5px' : '15px',
                                        borderBottomRightRadius: msg.isBot ? '15px' : '5px',
                                        lineHeight: '1.5'
                                    }}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="d-flex mb-3 justify-content-start">
                                <div className="me-2" style={{ color: 'var(--primary)', marginTop: '2px' }}><i className="fa-solid fa-paw"></i></div>
                                <div className="p-2 px-3 rounded-4 shadow-sm" style={{ background: '#ffffff', borderBottomLeftRadius: '5px' }}>
                                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center', height: '20px' }}>
                                        {[0, 1, 2].map(i => (
                                            <div key={i} style={{
                                                width: '8px', height: '8px', borderRadius: '50%',
                                                background: 'var(--primary)', opacity: 0.7,
                                                animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`
                                            }}></div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-2 border-top bg-white">
                        <form onSubmit={handleSend} className="d-flex align-items-center px-2 py-1 gap-2 rounded-pill" style={{ background: '#F1F1F1' }}>
                            <input
                                type="text"
                                className="form-control border-0 shadow-none bg-transparent"
                                placeholder="Ask about pets, adoption, shop..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                style={{ fontSize: '0.9rem' }}
                                disabled={isLoading}
                            />
                            <button
                                type="submit"
                                className="btn rounded-circle text-white d-flex align-items-center justify-content-center"
                                style={{ width: '35px', height: '35px', background: 'var(--primary)', flexShrink: 0 }}
                                disabled={isLoading}
                            >
                                <i className="fa-solid fa-paper-plane" style={{ fontSize: '0.8rem' }}></i>
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes bounce {
                    0%, 60%, 100% { transform: translateY(0); }
                    30% { transform: translateY(-6px); }
                }
            `}</style>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`btn btn-premium rounded-circle shadow-lg hover-float d-flex align-items-center justify-content-center ${isOpen ? 'd-none' : ''}`}
                style={{ width: '60px', height: '60px', padding: 0 }}>
                <i className="fa-solid fa-comment-dots fs-3"></i>
            </button>
        </div>
    );
};

export default Chatbot;
