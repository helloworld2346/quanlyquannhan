
export interface Unit {
    id: string;
    code: string;
    name: string;
    parentId: string | null;
    description: string;
    isActive: boolean;
}

export interface UnitFormData {
    code: string;
    name: string;
    parentId: string | null;
    description: string;
    isActive: boolean;
}
