import React from 'react';

const Badge = ({ children, variant = 'gray', className = '', ...props }) => {
    const variants = {
        green: "bg-green-500/20 text-green-400 border border-green-500/30",
        amber: "bg-amber-500/20 text-amber-400 border border-amber-500/30",
        red: "bg-red-500/20 text-red-400 border border-red-500/30",
        blue: "bg-blue-500/20 text-blue-400 border border-blue-500/30",
        purple: "bg-purple-500/20 text-purple-400 border border-purple-500/30",
        gray: "bg-gray-500/20 text-gray-400 border border-gray-500/30",
    };

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </span>
    );
};

export default Badge;
