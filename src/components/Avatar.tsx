import React, { useMemo } from 'react';
import { cn } from '../utils/cn';

interface AvatarProps {
    name: string;
    className?: string;
}

const COLORS = [
    'bg-red-500',
    'bg-orange-500',
    'bg-amber-500',
    'bg-yellow-500',
    'bg-lime-500',
    'bg-green-500',
    'bg-emerald-500',
    'bg-teal-500',
    'bg-cyan-500',
    'bg-sky-500',
    'bg-blue-500',
    'bg-indigo-500',
    'bg-violet-500',
    'bg-purple-500',
    'bg-fuchsia-500',
    'bg-pink-500',
    'bg-rose-500',
];

const Avatar: React.FC<AvatarProps> = ({ name, className }) => {
    const initials = useMemo(() => {
        const parts = name.trim().split(/\s+/);
        if (parts.length === 0) return '?';
        if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }, [name]);

    const colorClass = useMemo(() => {
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        const index = Math.abs(hash) % COLORS.length;
        return COLORS[index];
    }, [name]);

    return (
        <div
            className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm',
                colorClass,
                className
            )}
        >
            {initials}
        </div>
    );
};

export default Avatar;
