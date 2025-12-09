import React, { useState, useMemo } from 'react';
import { startOfWeek, addWeeks, format, isSameWeek, parseISO } from 'date-fns';
import { useRMS } from '../context/RMSContext';


import Avatar from '../components/Avatar';
import AllocationCell from '../components/AllocationCell';
import ContextMenu from '../components/ContextMenu';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKS_TO_SHOW = 12;

const Dashboard: React.FC = () => {
    const { employees, projects, allocations, addAllocation, deleteAllocation, clipboard, copyAllocations, pasteAllocations, clearAllocations } = useRMS();
    const [startDate, setStartDate] = useState(startOfWeek(new Date(), { weekStartsOn: 1 })); // Monday start
    const [selectedCell, setSelectedCell] = useState<{ employeeId: string, weekStart: string } | null>(null);
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; employeeId: string; weekStart: string } | null>(null);

    // Generate weeks
    const weeks = useMemo(() => {
        return Array.from({ length: WEEKS_TO_SHOW }).map((_, i) => {
            const date = addWeeks(startDate, i);
            return {
                date,
                label: format(date, 'MMM d'),
                iso: date.toISOString(),
            };
        });
    }, [startDate]);

    // Calculate utilization
    const getUtilization = (employeeId: string, weekStart: string) => {
        const employeeAllocations = allocations.filter(
            (a) => a.employeeId === employeeId && isSameWeek(parseISO(a.weekStartDate), parseISO(weekStart), { weekStartsOn: 1 })
        );
        const totalPercentage = employeeAllocations.reduce((sum, a) => sum + a.percentage, 0);
        return totalPercentage;
    };

    const getCellProjectCodes = (employeeId: string, weekStart: string) => {
        const employeeAllocations = allocations.filter(
            (a) => a.employeeId === employeeId && isSameWeek(parseISO(a.weekStartDate), parseISO(weekStart), { weekStartsOn: 1 })
        );

        return employeeAllocations
            .map(a => projects.find(p => p.id === a.projectId)?.projectCode)
            .filter((code): code is string => !!code);
    };

    const handleAllocationChange = (projectId: string, percentage: number) => {
        if (!selectedCell) return;

        if (percentage === 0) {
            // Remove allocation
            deleteAllocation(selectedCell.employeeId, projectId, selectedCell.weekStart);
        } else {
            addAllocation({
                employeeId: selectedCell.employeeId,
                projectId,
                weekStartDate: selectedCell.weekStart,
                percentage
            });
        }
        // Keep modal open to allow multiple project allocations
        // setSelectedCell(null); 
    };

    const handleWeekNav = (direction: 'prev' | 'next') => {
        setStartDate(prev => addWeeks(prev, direction === 'next' ? 1 : -1));
    }

    const handleContextMenu = (e: React.MouseEvent, employeeId: string, weekStart: string) => {
        e.preventDefault();
        setContextMenu({
            x: e.clientX,
            y: e.clientY,
            employeeId,
            weekStart
        });
    };

    const handleCopy = () => {
        if (!contextMenu) return;
        const cellAllocations = allocations.filter(
            (a) => a.employeeId === contextMenu.employeeId && isSameWeek(parseISO(a.weekStartDate), parseISO(contextMenu.weekStart), { weekStartsOn: 1 })
        );
        copyAllocations(cellAllocations);
    };

    const handlePaste = () => {
        if (!contextMenu) return;
        pasteAllocations(contextMenu.employeeId, contextMenu.weekStart);
    };

    const handleClear = () => {
        if (!contextMenu) return;
        clearAllocations(contextMenu.employeeId, contextMenu.weekStart);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Resource Center</h2>
                <div className="flex items-center gap-4">
                    <div className="flex items-center bg-white rounded-md shadow-sm border border-gray-200 p-1">
                        <button onClick={() => handleWeekNav('prev')} className="p-1 hover:bg-gray-100 rounded"><ChevronLeft className="w-5 h-5 text-gray-500" /></button>
                        <span className="px-3 text-sm font-medium text-gray-700">{format(startDate, 'MMM yyyy')}</span>
                        <button onClick={() => handleWeekNav('next')} className="p-1 hover:bg-gray-100 rounded"><ChevronRight className="w-5 h-5 text-gray-500" /></button>
                    </div>
                </div>
            </div>

            <div className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 z-10 w-64 shadow-sm">
                                    Team Member
                                </th>
                                {weeks.map((week) => (
                                    <th key={week.iso} className="px-2 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[120px]">
                                        {week.label} - {format(addWeeks(week.date, 0), 'MMM d')}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {employees.map((employee) => (
                                <tr key={employee.id} className="group hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap sticky left-0 bg-white group-hover:bg-gray-50 z-10 shadow-sm border-r border-gray-100 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <Avatar name={`${employee.firstName} ${employee.lastName}`} />
                                            <div>
                                                <div className="text-sm font-semibold text-gray-900">{employee.firstName} {employee.lastName}</div>
                                                <div className="text-xs text-gray-500">{employee.nickname} • {employee.maxCapacity}h</div>
                                            </div>
                                        </div>
                                    </td>
                                    {weeks.map((week) => {
                                        const utilization = getUtilization(employee.id, week.iso);
                                        const projectCodes = getCellProjectCodes(employee.id, week.iso);

                                        return (
                                            <td
                                                key={week.iso}
                                                className="px-1 py-2 text-center relative"
                                                onContextMenu={(e) => handleContextMenu(e, employee.id, week.iso)}
                                            >
                                                <AllocationCell
                                                    percentage={utilization}
                                                    projectCodes={projectCodes}
                                                    onClick={() => setSelectedCell({ employeeId: employee.id, weekStart: week.iso })}
                                                />
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Allocation Modal */}
            {selectedCell && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 transform transition-all">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">
                                    Manage Allocations
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    {employees.find(e => e.id === selectedCell.employeeId)?.firstName} • Week of {format(parseISO(selectedCell.weekStart), 'MMM d, yyyy')}
                                </p>
                            </div>
                            <button onClick={() => setSelectedCell(null)} className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                                <span className="sr-only">Close</span>
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <div className="space-y-3 max-h-[60vh] overflow-y-auto mb-6 pr-2">
                            {projects.map(project => {
                                const existing = allocations.find(
                                    a => a.employeeId === selectedCell.employeeId &&
                                        a.projectId === project.id &&
                                        isSameWeek(parseISO(a.weekStartDate), parseISO(selectedCell.weekStart), { weekStartsOn: 1 })
                                );

                                return (
                                    <div key={project.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors group">
                                        <div className="flex-1">
                                            <div className="font-medium text-sm text-gray-900">{project.name}</div>
                                            <div className="text-xs text-gray-500">{project.dcNumber}</div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="200"
                                                    className="w-20 pl-3 pr-8 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow"
                                                    placeholder="0"
                                                    value={existing?.percentage || ''}
                                                    onChange={(e) => handleAllocationChange(project.id, parseInt(e.target.value) || 0)}
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none">%</span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        <div className="flex justify-end pt-4 border-t border-gray-100">
                            <button
                                onClick={() => setSelectedCell(null)}
                                className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm hover:shadow focus:ring-4 focus:ring-blue-100"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Context Menu */}
            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={() => setContextMenu(null)}
                    onCopy={handleCopy}
                    onPaste={handlePaste}
                    onClear={handleClear}
                    canPaste={!!clipboard && clipboard.length > 0}
                />
            )}
        </div>
    );
};

export default Dashboard;
