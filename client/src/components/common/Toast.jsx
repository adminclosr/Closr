import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within ToastProvider');
    return context;
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'success', duration = 3000) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, duration);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={addToast}>
            {children}
            <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
                {toasts.map(toast => (
                    <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function ToastItem({ toast, onClose }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setVisible(true));
        const timer = setTimeout(() => setVisible(false), 2700);
        return () => clearTimeout(timer);
    }, []);

    const icons = {
        success: <CheckCircle2 size={18} className="text-green-400 shrink-0" />,
        warning: <AlertTriangle size={18} className="text-amber-400 shrink-0" />,
        info: <Info size={18} className="text-blue-400 shrink-0" />,
    };

    const borders = {
        success: 'border-green-500/30',
        warning: 'border-amber-500/30',
        info: 'border-blue-500/30',
    };

    return (
        <div
            className={`pointer-events-auto flex items-center gap-3 bg-[#131929] border ${borders[toast.type] || borders.info} rounded-xl px-5 py-3.5 shadow-2xl shadow-black/50 min-w-[300px] max-w-[420px] transition-all duration-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
        >
            {icons[toast.type] || icons.info}
            <span className="text-sm text-white font-medium flex-1">{toast.message}</span>
            <button onClick={onClose} className="text-[var(--text-muted)] hover:text-white p-1 rounded transition-colors shrink-0">
                <X size={14} />
            </button>
        </div>
    );
}

export default ToastProvider;
