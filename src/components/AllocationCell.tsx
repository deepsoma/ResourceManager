
import React from 'react';
import { cn } from '../utils/cn';

interface AllocationCellProps {
    percentage: number;
    projectCodes?: string[];
    onClick?: () => void;
    className?: string;
}

const AllocationCell: React.FC<AllocationCellProps> = ({ percentage, projectCodes, onClick, className }) => {
    // Determine color based on utilization

    let barClass = 'bg-gray-300';
    let striped = false;

    if (percentage > 0) {
        if (percentage > 200) {
            barClass = 'bg-red-600';
        } else if (percentage > 100) {
            barClass = 'bg-red-400';
            striped = true;
        } else if (percentage >= 80) {
            barClass = 'bg-blue-500';
        } else {
            barClass = 'bg-orange-400';
        }
    }

    return (
        <div
            onClick={onClick}
            className={cn(
                'w-full h-full min-h-[48px] p-1 cursor-pointer transition-colors hover:bg-gray-50',
                className
            )}
        >
            {percentage > 0 ? (
                <div className={cn("w-full h-full rounded-md relative overflow-hidden flex items-center px-2", barClass)}>
                    {striped && (
                        <div className="absolute inset-0 opacity-20" style={{
                            backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)',
                            backgroundSize: '1rem 1rem'
                        }}></div>
                    )}
                    <div className="relative z-10 flex items-center justify-between w-full">
                        <span className="text-xs font-bold text-white">
                            {percentage}%
                        </span>
                        {projectCodes && projectCodes.length > 0 && (
                            <span className="text-[10px] font-medium text-white/90 truncate ml-1">
                                {projectCodes.join(', ')}
                            </span>
                        )}
                    </div>
                </div>
            ) : (
                <div className="w-full h-full rounded-md border border-dashed border-gray-200 hover:border-gray-300"></div>
            )}
        </div>
    );
};

export default AllocationCell;
