import React from 'react';
import clsx from 'clsx';

const Input = ({ label, className, error, ...props }) => {
    return (
        <div className={clsx('flex flex-col gap-2', className)}>
            {label && <label className="text-sm font-medium text-muted ml-1">{label}</label>}
            <input
                className={clsx(
                    "input-base w-full",
                    error && "border-red-500 focus:border-red-500 focus:ring-red-500/50"
                )}
                {...props}
            />
            {error && <span className="text-xs text-red-500 ml-1">{error}</span>}
        </div>
    );
};

export default Input;
