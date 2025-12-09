import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AppState, Employee, Project, Allocation } from '../types';

interface RMSContextType extends AppState {
    addEmployee: (employee: Employee) => void;
    updateEmployee: (employee: Employee) => void;
    deleteEmployee: (id: string) => void;
    addProject: (project: Project) => void;
    updateProject: (project: Project) => void;
    deleteProject: (id: string) => void;
    addAllocation: (allocation: Allocation) => void;
    updateAllocation: (allocation: Allocation) => void;
    deleteAllocation: (employeeId: string, projectId: string, weekStartDate: string) => void;
    exportData: () => void;
    importData: (file: File) => Promise<void>;
    resetData: () => void;
    clipboard: Allocation[] | null;
    copyAllocations: (allocations: Allocation[]) => void;
    pasteAllocations: (targetEmployeeId: string, targetWeekStart: string) => void;
    clearAllocations: (employeeId: string, weekStart: string) => void;
}

const RMSContext = createContext<RMSContextType | undefined>(undefined);

const STORAGE_KEY = 'rms_data';

const INITIAL_STATE: AppState = {
    employees: [],
    projects: [],
    allocations: [],
};

export const RMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<AppState>(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : INITIAL_STATE;
    });

    const [clipboard, setClipboard] = useState<Allocation[] | null>(null);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }, [state]);

    const addEmployee = (employee: Employee) => {
        setState((prev) => ({ ...prev, employees: [...prev.employees, employee] }));
    };

    const updateEmployee = (employee: Employee) => {
        setState((prev) => ({
            ...prev,
            employees: prev.employees.map((e) => (e.id === employee.id ? employee : e)),
        }));
    };

    const deleteEmployee = (id: string) => {
        setState((prev) => ({
            ...prev,
            employees: prev.employees.filter((e) => e.id !== id),
            allocations: prev.allocations.filter((a) => a.employeeId !== id),
        }));
    };

    const addProject = (project: Project) => {
        setState((prev) => ({ ...prev, projects: [...prev.projects, project] }));
    };

    const updateProject = (project: Project) => {
        setState((prev) => ({
            ...prev,
            projects: prev.projects.map((p) => (p.id === project.id ? project : p)),
        }));
    };

    const deleteProject = (id: string) => {
        setState((prev) => ({
            ...prev,
            projects: prev.projects.filter((p) => p.id !== id),
            allocations: prev.allocations.filter((a) => a.projectId !== id),
        }));
    };

    const addAllocation = (allocation: Allocation) => {
        setState((prev) => {
            // Remove existing allocation for same employee, project, week if exists to avoid duplicates
            const filtered = prev.allocations.filter(
                a => !(a.employeeId === allocation.employeeId && a.projectId === allocation.projectId && a.weekStartDate === allocation.weekStartDate)
            );
            return { ...prev, allocations: [...filtered, allocation] };
        });
    };

    const updateAllocation = (allocation: Allocation) => {
        // Same as add for now, as it replaces based on composite key logic if we treat it that way
        // But strictly update should find by key.
        // Let's use addAllocation logic which handles replacement/upsert
        addAllocation(allocation);
    };

    const deleteAllocation = (employeeId: string, projectId: string, weekStartDate: string) => {
        setState((prev) => ({
            ...prev,
            allocations: prev.allocations.filter(
                (a) => !(a.employeeId === employeeId && a.projectId === projectId && a.weekStartDate === weekStartDate)
            ),
        }));
    };

    const exportData = () => {
        const dataStr = JSON.stringify(state, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `rms_backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const importData = (file: File): Promise<void> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const json = JSON.parse(e.target?.result as string);
                    // Basic validation could be added here
                    if (json.employees && json.projects && json.allocations) {
                        setState(json);
                        resolve();
                    } else {
                        reject(new Error('Invalid file structure'));
                    }
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = (err) => reject(err);
            reader.readAsText(file);
        });
    };

    const resetData = () => {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            setState(INITIAL_STATE);
        }
    }

    const copyAllocations = (allocations: Allocation[]) => {
        setClipboard(allocations);
    };

    const pasteAllocations = (targetEmployeeId: string, targetWeekStart: string) => {
        if (!clipboard || clipboard.length === 0) return;

        setState((prev) => {
            // 1. Remove existing allocations for the target cell
            const filtered = prev.allocations.filter(
                a => !(a.employeeId === targetEmployeeId && a.weekStartDate === targetWeekStart)
            );

            // 2. Create new allocations from clipboard
            const newAllocations = clipboard.map(a => ({
                ...a,
                employeeId: targetEmployeeId,
                weekStartDate: targetWeekStart
            }));

            return { ...prev, allocations: [...filtered, ...newAllocations] };
        });
    };

    const clearAllocations = (employeeId: string, weekStart: string) => {
        setState((prev) => ({
            ...prev,
            allocations: prev.allocations.filter(
                a => !(a.employeeId === employeeId && a.weekStartDate === weekStart)
            )
        }));
    };

    return (
        <RMSContext.Provider
            value={{
                ...state,
                addEmployee,
                updateEmployee,
                deleteEmployee,
                addProject,
                updateProject,
                deleteProject,
                addAllocation,
                updateAllocation,
                deleteAllocation,
                exportData,
                importData,
                resetData,
                clipboard,
                copyAllocations,
                pasteAllocations,
                clearAllocations
            }}
        >
            {children}
        </RMSContext.Provider>
    );
};

export const useRMS = () => {
    const context = useContext(RMSContext);
    if (context === undefined) {
        throw new Error('useRMS must be used within a RMSProvider');
    }
    return context;
};
