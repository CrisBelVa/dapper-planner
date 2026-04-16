import React from 'react';
import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';

const Select = ({ label, options, className, ...props }) => {
    return (
        <div className={clsx('flex flex-col gap-2', className)}>
            {label && <label className="text-sm font-medium text-gray-500 ml-1">{label}</label>}
            <div className="relative">
                <select
                    className="input-base w-full appearance-none cursor-pointer pr-10"
                    {...props}
                >
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-white text-gray-900 py-2">
                            {opt.label}
                        </option>
                    ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                    <ChevronDown size={16} />
                </div>
            </div>
        </div>
    );
};

export default Select;
