export type UserRole = 'super_admin' | 'admin' | 'cardiologist' | 'patient';

export interface AuthUser {
    id: number;
    name: string;
    username?: string | null;
    email: string | null;
    phone?: string | null;
    email_verified_at: string | null;
    roles: UserRole[];
    permissions: string[];
}

export interface EmergencyContext {
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
    cardiologist_name: string | null;
    cardiologist_phone: string | null;
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
    warning?: string | null;
    info?: string | null;
}

export interface SharedPageProps {
    appName: string;
    locale?: 'fr' | 'en';
    auth: {
        user: AuthUser | null;
    };
    emergencyContext?: EmergencyContext | null;
    flash: FlashMessages;
    [key: string]: unknown;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}
