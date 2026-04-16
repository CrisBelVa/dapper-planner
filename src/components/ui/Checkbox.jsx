import React from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';

const Checkbox = ({ label, checked, onChange, className }) => {
    return (
        <div
            className={clsx(
                'flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all duration-200 group select-none',
                checked
                    ? 'bg-primary/10 border-primary/50 shadow-[0_0_15px_rgba(99,102,241,0.15)]'
                    : 'bg-gray-50 border-gray-200 hover:border-gray-300 hover:bg-gray-100',
                className
            )}
            onClick={() => onChange(!checked)}
        >
            <div className={clsx(
                'w-6 h-6 rounded-lg border flex items-center justify-center transition-all duration-200',
                checked
                    ? 'bg-primary border-primary shadow-sm scale-110'
                    : 'border-gray-300 bg-white group-hover:border-gray-400'
            )}>
                <Check
                    size={14}
                    className={clsx(
                        "text-white transition-transform duration-200",
                        checked ? "scale-100" : "scale-0"
                    )}
                />
            </div>
            <span className={clsx('font-medium transition-colors', checked ? 'text-gray-900' : 'text-gray-500 group-hover:text-gray-700')}>
                {label}
            </span>
        </div>
    );
};

export default Checkbox;
