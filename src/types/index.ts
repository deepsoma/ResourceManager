export interface Employee {
    id: string;
    nickname: string;
    firstName: string;
    lastName: string;
    maxCapacity: number; // Default 80 hours (200%)
}

export interface Project {
    id: string;
    name: string;
    dcNumber: string;
    projectCode?: string;
    startDate: string; // ISO Date string
    endDate: string; // ISO Date string
    allocationRequired: number; // Percentage
}

export interface Allocation {
    employeeId: string;
    projectId: string;
    weekStartDate: string; // ISO Date string (Monday)
    percentage: number;
}

export interface AppState {
    employees: Employee[];
    projects: Project[];
    allocations: Allocation[];
}
