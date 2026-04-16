import React from 'react';
import clsx from 'clsx';

const Button = ({ children, variant = 'primary', className, ...props }) => {
    const variants = {
        primary: 'bg-primary hover:bg-primary/90 text-white shadow-neon',
        secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-900 border border-gray-200',
        outline: 'bg-transparent border border-primary text-primary hover:bg-primary/10',
        ghost: 'bg-transparent hover:bg-gray-100 text-gray-500 hover:text-primary',
    };

    return (
        <button
            className={clsx(
                'btn-base flex items-center justify-center gap-2',
                variants[variant],
                className
            )}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
