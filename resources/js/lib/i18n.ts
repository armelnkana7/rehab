import { usePage } from '@inertiajs/react';
import type { SharedPageProps } from '@/types';

const translations = {
    fr: {
        // Navigation & Spaces
        'space.patient': 'Espace Patient',
        'space.cardiologist': 'Espace Cardiologue',
        'space.admin': 'Administration',
        'nav.dashboard': 'Tableau de bord',
        'nav.home': 'Accueil',
        'nav.program': 'Mon programme',
        'nav.program_short': 'Programme',
        'nav.daily_tracking': 'Suivi quotidien',
        'nav.daily_short': 'Suivi',
        'nav.progress': 'Ma progression',
        'nav.progress_short': 'Progrès',
        'nav.messages': 'Messagerie',
        'nav.medical_profile': 'Profil médical',
        'nav.acceptability': 'Avis fin programme',
        'nav.notifications': 'Notifications',
        'nav.patients': 'Mes patients',
        'nav.screening': 'Registre Screening',
        'nav.programs': 'Programmes',
        'nav.alerts': 'Alertes cliniques',
        'nav.users': 'Utilisateurs',
        'nav.roles': 'Rôles & Permissions',
        'nav.cardiologists': 'Cardiologues',
        'nav.establishments': 'Établissements',
        'nav.documents': 'Documents & Ressources',
        'nav.activity_logs': 'Journaux d’activité',
        'nav.settings': 'Paramètres globaux',
        'common.profile_security': 'Mon profil & sécurité',
        'common.logout': 'Se déconnecter',
        'common.emergency': 'Urgence',
        'common.loading': 'Préparation de votre espace santé...',
    },
    en: {
        // Navigation & Spaces
        'space.patient': 'Patient Space',
        'space.cardiologist': 'Cardiologist Space',
        'space.admin': 'Administration',
        'nav.dashboard': 'Dashboard',
        'nav.home': 'Home',
        'nav.program': 'My Program',
        'nav.program_short': 'Program',
        'nav.daily_tracking': 'Daily Tracking',
        'nav.daily_short': 'Tracking',
        'nav.progress': 'My Progress',
        'nav.progress_short': 'Progress',
        'nav.messages': 'Messages',
        'nav.medical_profile': 'Medical Profile',
        'nav.acceptability': 'End-of-Study Survey',
        'nav.notifications': 'Notifications',
        'nav.patients': 'My Patients',
        'nav.screening': 'Screening Registry',
        'nav.programs': 'Programs',
        'nav.alerts': 'Clinical Alerts',
        'nav.users': 'Users',
        'nav.roles': 'Roles & Permissions',
        'nav.cardiologists': 'Cardiologists',
        'nav.establishments': 'Establishments',
        'nav.documents': 'Documents & Resources',
        'nav.activity_logs': 'Activity Logs',
        'nav.settings': 'Global Settings',
        'common.profile_security': 'Profile & Security',
        'common.logout': 'Sign out',
        'common.emergency': 'Emergency',
        'common.loading': 'Preparing your health space...',
    },
} as const;

export type TranslationKey = keyof typeof translations.fr;

export function useTranslation() {
    const { locale = 'fr' } = usePage<SharedPageProps>().props;
    const activeLocale = locale === 'en' ? 'en' : 'fr';

    const t = (key: TranslationKey): string => {
        return translations[activeLocale][key] ?? translations.fr[key] ?? key;
    };

    return { t, locale: activeLocale };
}
