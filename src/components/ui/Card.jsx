import React from 'react';
import clsx from 'clsx';

const Card = ({ children, className, title, subtitle, action }) => {
    return (
        <div className={clsx('glass-panel rounded-2xl p-6 relative overflow-hidden group', className)}>
            {/* Subtle gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            {(title || subtitle) && (
                <div className="flex justify-between items-start mb-6 relative z-10">
                    <div>
                        {title && <h3 className="text-lg font-bold text-gray-900 tracking-tight">{title}</h3>}
                        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
                    </div>
                    {action && <div>{action}</div>}
                </div>
            )}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
};

export default Card;
