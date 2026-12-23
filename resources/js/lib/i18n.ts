import i18n from "i18next";
import { cloneElement, isValidElement, type ReactNode } from "react";
import {
    initReactI18next,
    useTranslation as useReactTranslation,
} from "react-i18next";
import { useEffect } from "react";
import { usePage } from "@inertiajs/react";
import type { SharedPageProps } from "@/types";

const translations = {
    fr: {
        // Navigation & Spaces
        "space.patient": "Espace Patient",
        "space.cardiologist": "Espace Cardiologue",
        "space.admin": "Administration",
        "nav.dashboard": "Tableau de bord",
        "nav.home": "Accueil",
        "nav.program": "Mon programme",
        "nav.program_short": "Programme",
        "nav.daily_tracking": "Suivi quotidien",
        "nav.daily_short": "Suivi",
        "nav.progress": "Ma progression",
        "nav.progress_short": "Progrès",
        "nav.messages": "Messagerie",
        "nav.medical_profile": "Profil médical",
        "nav.acceptability": "Avis fin programme",
        "nav.notifications": "Notifications",
        "nav.patients": "Mes patients",
        "nav.screening": "Registre Screening",
        "nav.programs": "Programmes",
        "nav.alerts": "Alertes cliniques",
        "nav.users": "Utilisateurs",
        "nav.roles": "Rôles & Permissions",
        "nav.cardiologists": "Cardiologues",
        "nav.establishments": "Établissements",
        "nav.documents": "Documents & Ressources",
        "nav.activity_logs": "Journaux d’activité",
        "nav.settings": "Paramètres globaux",
        "common.profile_security": "Mon profil & sécurité",
        "common.logout": "Se déconnecter",
        "common.emergency": "Urgence",
        "common.loading": "Préparation de votre espace santé...",
        Pagination: "Pagination",
        "Fil d'Ariane": "Fil d'Ariane",
        "Affichage de": "Affichage de",
        à: "à",
        sur: "sur",
        résultats: "résultats",
        Précédent: "Précédent",
        Suivant: "Suivant",
        "Aucune donnée disponible": "Aucune donnée disponible",
        "Aucun élément ne correspond à vos critères actuels.":
            "Aucun élément ne correspond à vos critères actuels.",
        Confirmer: "Confirmer",
        Annuler: "Annuler",
        "Traitement...": "Traitement...",
        "Réadaptation cardiovasculaire à domicile":
            "Réadaptation cardiovasculaire à domicile",
        "Mon espace santé": "Mon espace santé",
        "Se connecter": "Se connecter",
        "Plateforme médicale de télé-réadaptation cardiaque":
            "Plateforme médicale de télé-réadaptation cardiaque",
        "Votre réadaptation cardiovasculaire à domicile, guidée et sécurisée.":
            "Votre réadaptation cardiovasculaire à domicile, guidée et sécurisée.",
        "Cardio Rehab accompagne les patients souffrant d'insuffisance cardiaque au quotidien et offre aux cardiologues un télésuivi clinique précis, fluide et réactif.":
            "Cardio Rehab accompagne les patients souffrant d'insuffisance cardiaque au quotidien et offre aux cardiologues un télésuivi clinique précis, fluide et réactif.",
        "Ouvrir mon tableau de bord": "Ouvrir mon tableau de bord",
        "Accéder à mon espace": "Accéder à mon espace",
        "Suivi structuré • Alertes cliniques • Confidentialité stricte":
            "Suivi structuré • Alertes cliniques • Confidentialité stricte",
        "Séances guidées & échelle de Borg":
            "Séances guidées & échelle de Borg",
        "Planning clair, chronomètre temps réel, consignes de sécurité et suivi quotidien adaptés à tous les écrans.":
            "Planning clair, chronomètre temps réel, consignes de sécurité et suivi quotidien adaptés à tous les écrans.",
        "Télésuivi cardiologique avancé": "Télésuivi cardiologique avancé",
        "Dossier patient en 10 onglets, courbes d’évolution clinique et alertes automatiques sur seuils configurables.":
            "Dossier patient en 10 onglets, courbes d’évolution clinique et alertes automatiques sur seuils configurables.",
        "Confidentialité médicale native": "Confidentialité médicale native",
        "Isolation stricte des dossiers patients, stockage privé avec liens signés temporaires et traçabilité complète.":
            "Isolation stricte des dossiers patients, stockage privé avec liens signés temporaires et traçabilité complète.",
        "Plateforme de réadaptation cardiovasculaire.":
            "Plateforme de réadaptation cardiovasculaire.",
        "Connexion chiffrée & données médicales strictement isolées":
            "Connexion chiffrée & données médicales strictement isolées",
        "Activer le mode sombre": "Activer le mode sombre",
        "Activer le mode clair": "Activer le mode clair",
        "Connexion à votre espace": "Connexion à votre espace",
        "Accédez en toute sécurité à votre suivi de réadaptation cardiaque.":
            "Accédez en toute sécurité à votre suivi de réadaptation cardiaque.",
        Connexion: "Connexion",
        "E-mail, nom d’utilisateur ou téléphone":
            "E-mail, nom d’utilisateur ou téléphone",
        "s.kamga, patient@cardiorehab.cm ou +237 690 34 56 78":
            "s.kamga, patient@cardiorehab.cm ou +237 690 34 56 78",
        "Mot de passe": "Mot de passe",
        "Mot de passe oublié ?": "Mot de passe oublié ?",
        "Rester connecté sur cet appareil": "Rester connecté sur cet appareil",
        "Connexion en cours...": "Connexion en cours...",
        "Nouveau patient ?": "Nouveau patient ?",
        "Créer un compte": "Créer un compte",
        "Mot de passe oublié": "Mot de passe oublié",
        "Indiquez votre adresse e-mail pour recevoir un lien de réinitialisation sécurisé.":
            "Indiquez votre adresse e-mail pour recevoir un lien de réinitialisation sécurisé.",
        "Adresse e-mail": "Adresse e-mail",
        "nom@exemple.fr": "nom@exemple.fr",
        "Envoi en cours...": "Envoi en cours...",
        "Envoyer le lien de réinitialisation":
            "Envoyer le lien de réinitialisation",
        "Retour à la connexion": "Retour à la connexion",
        "Inscription contrôlée": "Inscription contrôlée",
        "L’accès à Cardio Rehab s’effectue dans le cadre d’un suivi médical encadré.":
            "L’accès à Cardio Rehab s’effectue dans le cadre d’un suivi médical encadré.",
        Inscription: "Inscription",
        "Inscription sur invitation médicale":
            "Inscription sur invitation médicale",
        "Pour garantir la sécurité de votre dossier médical, votre compte est créé directement par votre cardiologue ou votre établissement de santé.":
            "Pour garantir la sécurité de votre dossier médical, votre compte est créé directement par votre cardiologue ou votre établissement de santé.",
        Prénom: "Prénom",
        Nom: "Nom",
        "Téléphone (optionnel)": "Téléphone (optionnel)",
        "Confirmer le mot de passe": "Confirmer le mot de passe",
        "Création du compte...": "Création du compte...",
        "Créer mon compte": "Créer mon compte",
        "Déjà inscrit ?": "Déjà inscrit ?",
        "Nouveau mot de passe": "Nouveau mot de passe",
        "Choisissez un mot de passe robuste pour protéger votre espace médical.":
            "Choisissez un mot de passe robuste pour protéger votre espace médical.",
        "Réinitialiser le mot de passe": "Réinitialiser le mot de passe",
        "Mise à jour...": "Mise à jour...",
        "Enregistrer le nouveau mot de passe":
            "Enregistrer le nouveau mot de passe",
        "Vérifiez votre adresse e-mail": "Vérifiez votre adresse e-mail",
        "Cliquez sur le lien que nous venons de vous envoyer pour activer votre accès sécurisé.":
            "Cliquez sur le lien que nous venons de vous envoyer pour activer votre accès sécurisé.",
        "Vérification e-mail": "Vérification e-mail",
        "Un nouveau lien de vérification vient d’être envoyé à votre adresse e-mail.":
            "Un nouveau lien de vérification vient d’être envoyé à votre adresse e-mail.",
        "Renvoyer l’e-mail de vérification":
            "Renvoyer l’e-mail de vérification",
        "Installer l’application": "Installer l’application",
        Installer: "Installer",
        "Pour installer l’application sur votre iPhone ou iPad :":
            "Pour installer l’application sur votre iPhone ou iPad :",
        "Touchez Partager dans Safari.": "Touchez Partager dans Safari.",
        "Sélectionnez « Sur l’écran d’accueil », puis Ajouter.":
            "Sélectionnez « Sur l’écran d’accueil », puis Ajouter.",
        Fermer: "Fermer",
        "L’installation n’a pas pu démarrer. Utilisez le menu de votre navigateur.":
            "L’installation n’a pas pu démarrer. Utilisez le menu de votre navigateur.",
        "Mon tableau de bord": "Mon tableau de bord",
        "Votre espace de réadaptation": "Votre espace de réadaptation",
        "Bonjour {{name}}": "Bonjour {{name}}",
        "Vous progressez sur « {{title}} ».":
            "Vous progressez sur « {{title}} ».",
        "Suivez vos constantes quotidiennes et vos séances de réadaptation à votre rythme.":
            "Suivez vos constantes quotidiennes et vos séances de réadaptation à votre rythme.",
        "Mes mesures du jour": "Mes mesures du jour",
        Avancement: "Avancement",
        "Programme actif": "Programme actif",
        "{{count}} séance(s) réalisée(s)": "{{count}} séance(s) réalisée(s)",
        "{{count}} séance(s) restante(s)": "{{count}} séance(s) restante(s)",
        "Séances réalisées": "Séances réalisées",
        "sur {{count}} planifiées": "sur {{count}} planifiées",
        "Aucun programme actif": "Aucun programme actif",
        Observance: "Observance",
        "Régularité de votre suivi": "Régularité de votre suivi",
        Excellente: "Excellente",
        "À encourager": "À encourager",
        "Dernier poids": "Dernier poids",
        "Relevé du {{date}}": "Relevé du {{date}}",
        "À renseigner": "À renseigner",
        "Tension & Pouls": "Tension & Pouls",
        "Pouls au repos : {{value}} bpm": "Pouls au repos : {{value}} bpm",
        "Aucune mesure récente": "Aucune mesure récente",
        "Séance prévue aujourd’hui": "Séance prévue aujourd’hui",
        "Exercices guidés avec chronomètre et échelle de Borg.":
            "Exercices guidés avec chronomètre et échelle de Borg.",
        "Planning du jour": "Planning du jour",
        "Aucune séance planifiée aujourd’hui":
            "Aucune séance planifiée aujourd’hui",
        "Profitez-en pour enregistrer vos mesures quotidiennes ou consulter votre prochaine séance.":
            "Profitez-en pour enregistrer vos mesures quotidiennes ou consulter votre prochaine séance.",
        "Consulter mon planning": "Consulter mon planning",
        "Intensité {{value}}": "Intensité {{value}}",
        "{{count}} exercices": "{{count}} exercices",
        Démarrer: "Démarrer",
        Validé: "Validé",
        "Recommandations médicales": "Recommandations médicales",
        "Conseils validés par votre cardiologue référent.":
            "Conseils validés par votre cardiologue référent.",
        "Aucune recommandation particulière publiée récemment.":
            "Aucune recommandation particulière publiée récemment.",
        "Tableau de bord Cardiologue": "Tableau de bord Cardiologue",
        "Poste de télésuivi cardiologique": "Poste de télésuivi cardiologique",
        "Tableau de bord clinique": "Tableau de bord clinique",
        "Supervisez votre file active de {{count}} patient(s), traitez les alertes prioritaires et suivez l’observance des programmes.":
            "Supervisez votre file active de {{count}} patient(s), traitez les alertes prioritaires et suivez l’observance des programmes.",
        "Mes patients": "Mes patients",
        Programmes: "Programmes",
        "File active": "File active",
        "{{count}} patient(s) actif(s)": "{{count}} patient(s) actif(s)",
        "{{count}} séance(s) validée(s)": "{{count}} séance(s) validée(s)",
        "Patients suivis": "Patients suivis",
        "{{count}} actifs en programme": "{{count}} actifs en programme",
        "Attention particulière": "Attention particulière",
        "{{count}} alerte(s) ouverte(s)": "{{count}} alerte(s) ouverte(s)",
        "Action requise": "Action requise",
        "Tout est calme": "Tout est calme",
        "Observance moyenne": "Observance moyenne",
        "{{count}} séances réalisées": "{{count}} séances réalisées",
        "Alertes prioritaires": "Alertes prioritaires",
        "Classées par niveau de criticité clinique.":
            "Classées par niveau de criticité clinique.",
        "Tout voir": "Tout voir",
        "Aucune alerte ouverte": "Aucune alerte ouverte",
        "Tous vos patients sont actuellement dans leurs zones cibles.":
            "Tous vos patients sont actuellement dans leurs zones cibles.",
        "Timeline d’activité": "Timeline d’activité",
        "Dernières séances validées par vos patients.":
            "Dernières séances validées par vos patients.",
        "Aucune séance réalisée récemment.":
            "Aucune séance réalisée récemment.",
        "Administration — Tableau de bord": "Administration — Tableau de bord",
        "Console de pilotage SaaS": "Console de pilotage SaaS",
        "Administration Cardio Rehab": "Administration Cardio Rehab",
        "Supervision analytique des établissements, équipes médicales, programmes et journaux d’audit.":
            "Supervision analytique des établissements, équipes médicales, programmes et journaux d’audit.",
        "Gérer les utilisateurs": "Gérer les utilisateurs",
        Paramètres: "Paramètres",
        Utilisateurs: "Utilisateurs",
        "{{count}} cardiologue(s)": "{{count}} cardiologue(s)",
        "Patients actifs": "Patients actifs",
        "{{count}} programme(s) actif(s)": "{{count}} programme(s) actif(s)",
        Établissements: "Établissements",
        "Alertes ouvertes": "Alertes ouvertes",
        "Suivies par les cardiologues": "Suivies par les cardiologues",
        "Séances réalisées (14 derniers jours)":
            "Séances réalisées (14 derniers jours)",
        "Volume quotidien de séances validées par les patients":
            "Volume quotidien de séances validées par les patients",
        Séances: "Séances",
        "Répartition des comptes par rôle": "Répartition des comptes par rôle",
        "Distribution des accès actifs sur la plateforme":
            "Distribution des accès actifs sur la plateforme",
        Comptes: "Comptes",
        "Journal d’activité récent": "Journal d’activité récent",
        "Dernières opérations auditées sur la plateforme.":
            "Dernières opérations auditées sur la plateforme.",
        "Voir tout": "Voir tout",
        "Aucune activité enregistrée pour le moment.":
            "Aucune activité enregistrée pour le moment.",
        "Accès rapides": "Accès rapides",
        "Raccourcis de gestion quotidienne.":
            "Raccourcis de gestion quotidienne.",
        "Gérer les cardiologues": "Gérer les cardiologues",
        "Gérer les établissements": "Gérer les établissements",
        "Catalogue d’exercices": "Catalogue d’exercices",
        "Seuils cliniques & paramètres": "Seuils cliniques & paramètres",
        Notifications: "Notifications",
        "Mon suivi quotidien": "Mon suivi quotidien",
        "Renseignez chaque jour votre poids, vos constantes, vos traitements et votre ressenti.":
            "Renseignez chaque jour votre poids, vos constantes, vos traitements et votre ressenti.",
        "Mon pilulier du jour": "Mon pilulier du jour",
        "Cochez chaque médicament pris aujourd’hui.":
            "Cochez chaque médicament pris aujourd’hui.",
        "Mesures du jour": "Mesures du jour",
        "En cas de variation importante, votre cardiologue est automatiquement alerté.":
            "En cas de variation importante, votre cardiologue est automatiquement alerté.",
        Date: "Date",
        "Poids du matin (kg)": "Poids du matin (kg)",
        "Ex : 78.4": "Ex : 78.4",
        "Pouls au repos (bpm)": "Pouls au repos (bpm)",
        "Ex : 68": "Ex : 68",
        "Tension systolique (mmHg)": "Tension systolique (mmHg)",
        "Ex : 122": "Ex : 122",
        "Tension diastolique (mmHg)": "Tension diastolique (mmHg)",
        "Ex : 75": "Ex : 75",
        "Niveau de fatigue": "Niveau de fatigue",
        Essoufflement: "Essoufflement",
        "Traitement pris aujourd’hui": "Traitement pris aujourd’hui",
        "Gonflement des chevilles": "Gonflement des chevilles",
        "Symptômes éventuels ressentis aujourd’hui":
            "Symptômes éventuels ressentis aujourd’hui",
        "Observations personnelles (optionnel)":
            "Observations personnelles (optionnel)",
        "Sommeil, appétit, ressenti général...":
            "Sommeil, appétit, ressenti général...",
        "Enregistrement...": "Enregistrement...",
        "Enregistrer mes mesures": "Enregistrer mes mesures",
        "Historique récent": "Historique récent",
        "Vos 14 derniers relevés": "Vos 14 derniers relevés",
        "Aucun relevé enregistré.": "Aucun relevé enregistré.",
        TA: "TA",
        FC: "FC",
        "Fatigue {{value}}/10": "Fatigue {{value}}/10",
        "Planning de vos séances prescrites par votre cardiologue.":
            "Planning de vos séances prescrites par votre cardiologue.",
        "Séances à réaliser ({{count}})": "Séances à réaliser ({{count}})",
        "Calendrier ({{count}})": "Calendrier ({{count}})",
        "Historique ({{count}})": "Historique ({{count}})",
        "Aujourd’hui": "Aujourd’hui",
        "Prévue le {{date}}": "Prévue le {{date}}",
        "Intensité : {{label}}": "Intensité : {{label}}",
        "Démarrer la séance": "Démarrer la séance",
        "Aucune séance réalisée pour le moment.":
            "Aucune séance réalisée pour le moment.",
        "Poids (kg)": "Poids (kg)",
        Systolique: "Systolique",
        Diastolique: "Diastolique",
        "Pouls (bpm)": "Pouls (bpm)",
        "Score de Borg": "Score de Borg",
        Fatigue: "Fatigue",
        Téléphone: "Téléphone",
        "E-mail": "E-mail",
        Utilisateur: "Utilisateur",
        Rôle: "Rôle",
        Statut: "Statut",
        Actions: "Actions",
        Actif: "Actif",
        Désactivé: "Désactivé",
        "Dernière connexion": "Dernière connexion",
        "Nouvel utilisateur": "Nouvel utilisateur",
        Rechercher: "Rechercher",
        "Rechercher par nom, e-mail, téléphone...":
            "Rechercher par nom, e-mail, téléphone...",
        "Rechercher un patient...": "Rechercher un patient...",
        "Rechercher un patient par nom ou e-mail...":
            "Rechercher un patient par nom ou e-mail...",
        "Tous les rôles": "Tous les rôles",
        "Tous les statuts": "Tous les statuts",
        Actifs: "Actifs",
        "Tous les niveaux": "Tous les niveaux",
        Priorité: "Priorité",
        Sélectionner: "Sélectionner",
        Classe: "Classe",
        "Molécule (ex: Bisoprolol)": "Molécule (ex: Bisoprolol)",
        "Dosage (ex: 5 mg)": "Dosage (ex: 5 mg)",
        Créer: "Créer",
        Modifier: "Modifier",
        Enregistrer: "Enregistrer",
        "Enregistrer les modifications": "Enregistrer les modifications",
        Supprimer: "Supprimer",
        Archiver: "Archiver",
        Exporter: "Exporter",
        Télécharger: "Télécharger",
        Envoyer: "Envoyer",
        Ajouter: "Ajouter",
        "Navigation rapide": "Navigation rapide",
        "Rechercher dans {{space}}...": "Rechercher dans {{space}}...",
        "Aucun résultat trouvé.": "Aucun résultat trouvé.",
        Navigation: "Navigation",
        "Journaux d’activité": "Journaux d’activité",
        "Traçabilité complète des opérations sensibles (sans exposition des valeurs médicales brutes).":
            "Traçabilité complète des opérations sensibles (sans exposition des valeurs médicales brutes).",
        "Aucun événement enregistré": "Aucun événement enregistré",
        "Les actions d’audit apparaîtront automatiquement ici.":
            "Les actions d’audit apparaîtront automatiquement ici.",
        "Gestion des cardiologues": "Gestion des cardiologues",
        Cardiologues: "Cardiologues",
        "Gérez les praticiens référents, leur numéro RPPS et leur rattachement hospitalier.":
            "Gérez les praticiens référents, leur numéro RPPS et leur rattachement hospitalier.",
        "Aucun cardiologue enregistré": "Aucun cardiologue enregistré",
        "Ajoutez un premier cardiologue pour démarrer le suivi des patients.":
            "Ajoutez un premier cardiologue pour démarrer le suivi des patients.",
        "Documents & Ressources cliniques": "Documents & Ressources cliniques",
        "Documents & Ressources": "Documents & Ressources",
        "Catalogue d’exercices prescriptibles et inventaire des documents médicaux privés.":
            "Catalogue d’exercices prescriptibles et inventaire des documents médicaux privés.",
        "Gestion des établissements": "Gestion des établissements",
        "Centres hospitaliers, cliniques et services de réadaptation cardiaque.":
            "Centres hospitaliers, cliniques et services de réadaptation cardiaque.",
        "Aucun établissement": "Aucun établissement",
        "Ajoutez un établissement partenaire pour rattacher vos équipes.":
            "Ajoutez un établissement partenaire pour rattacher vos équipes.",
        "Supervision des patients": "Supervision des patients",
        "Supervisez les affectations des patients aux cardiologues et établissements.":
            "Supervisez les affectations des patients aux cardiologues et établissements.",
        "Aucun patient trouvé": "Aucun patient trouvé",
        "Aucun dossier patient ne correspond à votre recherche.":
            "Aucun dossier patient ne correspond à votre recherche.",
        "Rôles & Permissions": "Rôles & Permissions",
        "Contrôlez finement les autorisations serveur de chaque rôle (Spatie Permission).":
            "Contrôlez finement les autorisations serveur de chaque rôle (Spatie Permission).",
        "Paramètres globaux": "Paramètres globaux",
        "Configurez les seuils médicaux d’alerte, la politique d’inscription et les rappels.":
            "Configurez les seuils médicaux d’alerte, la politique d’inscription et les rappels.",
        "Gestion des utilisateurs": "Gestion des utilisateurs",
        "Créez, modifiez et contrôlez les accès de l’ensemble des comptes.":
            "Créez, modifiez et contrôlez les accès de l’ensemble des comptes.",
        "Aucun utilisateur trouvé": "Aucun utilisateur trouvé",
        "Essayez de modifier vos filtres de recherche ou créez un nouveau compte.":
            "Essayez de modifier vos filtres de recherche ou créez un nouveau compte.",
        "Alertes cliniques": "Alertes cliniques",
        "Suivez et traitez les dépassements de seuils et symptômes signalés par vos patients.":
            "Suivez et traitez les dépassements de seuils et symptômes signalés par vos patients.",
        "Aucune alerte à afficher": "Aucune alerte à afficher",
        "Aucune alerte ne correspond à vos filtres actuels.":
            "Aucune alerte ne correspond à vos filtres actuels.",
        "Notifications cliniques": "Notifications cliniques",
        "Alertes automatiques et événements importants de votre file active.":
            "Alertes automatiques et événements importants de votre file active.",
        "Aucune notification": "Aucune notification",
        "Vous serez averti ici dès qu’une alerte clinique ou une activité importante survient.":
            "Vous serez averti ici dès qu’une alerte clinique ou une activité importante survient.",
        "Consultez les dossiers médicaux, l’observance et les constantes de vos patients attribués.":
            "Consultez les dossiers médicaux, l’observance et les constantes de vos patients attribués.",
        "Aucun patient attribué": "Aucun patient attribué",
        "Créez un premier dossier patient pour initier un programme de réadaptation.":
            "Créez un premier dossier patient pour initier un programme de réadaptation.",
        "Bilan clinique": "Bilan clinique",
        Dossier: "Dossier",
        "Programmes de réadaptation": "Programmes de réadaptation",
        "Créez des programmes personnalisés et générez automatiquement le planning de séances.":
            "Créez des programmes personnalisés et générez automatiquement le planning de séances.",
        "Aucun programme créé": "Aucun programme créé",
        "Prescrivez un programme personnalisé à l’un de vos patients.":
            "Prescrivez un programme personnalisé à l’un de vos patients.",
        "Registre de Screening": "Registre de Screening",
        "Registre de Screening (Annexe CRF)":
            "Registre de Screening (Annexe CRF)",
        "Suivi des patients évalués par site (HGY, HCY, CHUY) pour le diagramme de flux.":
            "Suivi des patients évalués par site (HGY, HCY, CHUY) pour le diagramme de flux.",
        "Aucune entrée de screening": "Aucune entrée de screening",
        "Enregistrez les patients évalués pour calculer le taux de recrutement.":
            "Enregistrez les patients évalués pour calculer le taux de recrutement.",
        "Questionnaire d’acceptabilité (S12)":
            "Questionnaire d’acceptabilité (S12)",
        "Questionnaire de fin de programme (S12)":
            "Questionnaire de fin de programme (S12)",
        "Votre avis aide l’équipe médicale à améliorer l’accompagnement Cardio Rehab.":
            "Votre avis aide l’équipe médicale à améliorer l’accompagnement Cardio Rehab.",
        "Consentement au télésuivi médical":
            "Consentement au télésuivi médical",
        "Avant de commencer, veuillez prendre connaissance de la protection de vos données de santé.":
            "Avant de commencer, veuillez prendre connaissance de la protection de vos données de santé.",
        "Consentement médical": "Consentement médical",
        "Vidéothèque & Exercices": "Vidéothèque & Exercices",
        "Vidéothèque & Fiches d’exercices": "Vidéothèque & Fiches d’exercices",
        "Consultez les consignes détaillées et démonstrations vidéo de chaque mouvement.":
            "Consultez les consignes détaillées et démonstrations vidéo de chaque mouvement.",
        "Nutrition & Médicaments": "Nutrition & Médicaments",
        "Nutrition & Prise des médicaments":
            "Nutrition & Prise des médicaments",
        "Conseils pratiques d’hygiène de vie adaptés à l’insuffisance cardiaque.":
            "Conseils pratiques d’hygiène de vie adaptés à l’insuffisance cardiaque.",
        "Mon profil médical": "Mon profil médical",
        "Synthèse de votre dossier cardiologique renseigné par votre équipe médicale.":
            "Synthèse de votre dossier cardiologique renseigné par votre équipe médicale.",
        "Messagerie médicale": "Messagerie médicale",
        "Messagerie sécurisée": "Messagerie sécurisée",
        "Mes notifications": "Mes notifications",
        "Rappels de séances, alertes et messages de votre équipe médicale.":
            "Rappels de séances, alertes et messages de votre équipe médicale.",
        "Vos rappels de séances et recommandations apparaîtront ici.":
            "Vos rappels de séances et recommandations apparaîtront ici.",
        "Mon programme de réadaptation": "Mon programme de réadaptation",
        "Aucun programme actif pour le moment":
            "Aucun programme actif pour le moment",
        "Votre cardiologue préparera prochainement votre programme personnalisé.":
            "Votre cardiologue préparera prochainement votre programme personnalisé.",
        "Toutes vos séances planifiées sont terminées !":
            "Toutes vos séances planifiées sont terminées !",
        "Félicitations pour votre régularité. Votre cardiologue pourra prolonger votre programme.":
            "Félicitations pour votre régularité. Votre cardiologue pourra prolonger votre programme.",
        "Ma progression": "Ma progression",
        "Suivez l’évolution de vos performances, de votre observance et de vos constantes.":
            "Suivez l’évolution de vos performances, de votre observance et de vos constantes.",
        "Séances terminées": "Séances terminées",
        "Temps actif cumulé": "Temps actif cumulé",
        "Borg moyen": "Borg moyen",
        "Zone cible : 11 – 14": "Zone cible : 11 – 14",
        "Évolution de mon poids (kg)": "Évolution de mon poids (kg)",
        "Suivi pondéral quotidien": "Suivi pondéral quotidien",
        "Tension artérielle & Pouls": "Tension artérielle & Pouls",
        "Évolution de vos constantes au repos":
            "Évolution de vos constantes au repos",
        "Effort perçu en séance (Borg)": "Effort perçu en séance (Borg)",
        "Échelle 6 à 20 — zone cible habituelle 11 à 14":
            "Échelle 6 à 20 — zone cible habituelle 11 à 14",
        "Fatigue & Essoufflement (0–10)": "Fatigue & Essoufflement (0–10)",
        "Ressenti quotidien déclaré": "Ressenti quotidien déclaré",
        "Mon profil & sécurité": "Mon profil & sécurité",
        "Gérez vos informations personnelles, votre mot de passe et vos sessions actives.":
            "Gérez vos informations personnelles, votre mot de passe et vos sessions actives.",
        "Tout marquer comme lu": "Tout marquer comme lu",
        Voir: "Voir",
        "Échangez directement avec {{name}} (hors urgence médicale).":
            "Échangez directement avec {{name}} (hors urgence médicale).",
        "Messages chiffrés": "Messages chiffrés",
        "Aucun message pour le moment": "Aucun message pour le moment",
        "Posez une question non urgente à votre cardiologue sur votre programme ou vos exercices.":
            "Posez une question non urgente à votre cardiologue sur votre programme ou vos exercices.",
        "Écrivez votre message à votre cardiologue...":
            "Écrivez votre message à votre cardiologue...",
        "Envoi...": "Envoi...",
        "Envoyer le message": "Envoyer le message",
        Lu: "Lu",
        "Informations personnelles": "Informations personnelles",
        "Nom complet :": "Nom complet :",
        "Date de naissance :": "Date de naissance :",
        "Taille / Poids de référence :": "Taille / Poids de référence :",
        "Contact d’urgence :": "Contact d’urgence :",
        "Cardiologue référent": "Cardiologue référent",
        "Tél : {{phone}}": "Tél : {{phone}}",
        "Aucun cardiologue référent attribué pour le moment.":
            "Aucun cardiologue référent attribué pour le moment.",
        "Diagnostic & Profil cardiaque": "Diagnostic & Profil cardiaque",
        "FEVG : {{value}}%": "FEVG : {{value}}%",
        "Fréquence cardiaque max à l’effort :":
            "Fréquence cardiaque max à l’effort :",
        "Antécédents médicaux": "Antécédents médicaux",
        Allergies: "Allergies",
        "Mes traitements en cours": "Mes traitements en cours",
        "Renseignés et mis à jour par votre cardiologue.":
            "Renseignés et mis à jour par votre cardiologue.",
        "Aucun traitement renseigné.": "Aucun traitement renseigné.",
        "Documents médicaux partagés": "Documents médicaux partagés",
    },
    en: {
        // Navigation & Spaces
        "space.patient": "Patient Space",
        "space.cardiologist": "Cardiologist Space",
        "space.admin": "Administration",
        "nav.dashboard": "Dashboard",
        "nav.home": "Home",
        "nav.program": "My Program",
        "nav.program_short": "Program",
        "nav.daily_tracking": "Daily Tracking",
        "nav.daily_short": "Tracking",
        "nav.progress": "My Progress",
        "nav.progress_short": "Progress",
        "nav.messages": "Messages",
        "nav.medical_profile": "Medical Profile",
        "nav.acceptability": "End-of-Study Survey",
        "nav.notifications": "Notifications",
        "nav.patients": "My Patients",
        "nav.screening": "Screening Registry",
        "nav.programs": "Programs",
        "nav.alerts": "Clinical Alerts",
        "nav.users": "Users",
        "nav.roles": "Roles & Permissions",
        "nav.cardiologists": "Cardiologists",
        "nav.establishments": "Establishments",
        "nav.documents": "Documents & Resources",
        "nav.activity_logs": "Activity Logs",
        "nav.settings": "Global Settings",
        "common.profile_security": "Profile & Security",
        "common.logout": "Sign out",
        "common.emergency": "Emergency",
        "common.loading": "Preparing your health space...",
        Pagination: "Pagination",
        "Fil d'Ariane": "Breadcrumbs",
        "Affichage de": "Showing",
        à: "to",
        sur: "of",
        résultats: "results",
        Précédent: "Previous",
        Suivant: "Next",
        "Aucune donnée disponible": "No data available",
        "Aucun élément ne correspond à vos critères actuels.":
            "No items match your current criteria.",
        Confirmer: "Confirm",
        Annuler: "Cancel",
        "Traitement...": "Processing...",
        "Réadaptation cardiovasculaire à domicile":
            "Home-based cardiovascular rehabilitation",
        "Mon espace santé": "My health space",
        "Se connecter": "Sign in",
        "Plateforme médicale de télé-réadaptation cardiaque":
            "Cardiac tele-rehabilitation platform",
        "Votre réadaptation cardiovasculaire à domicile, guidée et sécurisée.":
            "Guided and secure cardiovascular rehabilitation at home.",
        "Cardio Rehab accompagne les patients souffrant d'insuffisance cardiaque au quotidien et offre aux cardiologues un télésuivi clinique précis, fluide et réactif.":
            "Cardio Rehab supports people living with heart failure and gives cardiologists precise, responsive clinical monitoring tools.",
        "Ouvrir mon tableau de bord": "Open my dashboard",
        "Accéder à mon espace": "Go to my space",
        "Suivi structuré • Alertes cliniques • Confidentialité stricte":
            "Structured monitoring • Clinical alerts • Strict confidentiality",
        "Séances guidées & échelle de Borg": "Guided sessions & Borg scale",
        "Planning clair, chronomètre temps réel, consignes de sécurité et suivi quotidien adaptés à tous les écrans.":
            "A clear schedule, live timer, safety guidance, and daily tracking on every screen.",
        "Télésuivi cardiologique avancé": "Advanced cardiac monitoring",
        "Dossier patient en 10 onglets, courbes d’évolution clinique et alertes automatiques sur seuils configurables.":
            "Ten-tab patient records, clinical trend charts, and automatic alerts with configurable thresholds.",
        "Confidentialité médicale native": "Privacy built into care",
        "Isolation stricte des dossiers patients, stockage privé avec liens signés temporaires et traçabilité complète.":
            "Strictly isolated patient records, private storage with temporary signed links, and full audit trails.",
        "Plateforme de réadaptation cardiovasculaire.":
            "Cardiovascular rehabilitation platform.",
        "Connexion chiffrée & données médicales strictement isolées":
            "Encrypted connection & strictly isolated medical records",
        "Activer le mode sombre": "Enable dark mode",
        "Activer le mode clair": "Enable light mode",
        "Connexion à votre espace": "Sign in to your account",
        "Accédez en toute sécurité à votre suivi de réadaptation cardiaque.":
            "Securely access your cardiac rehabilitation care.",
        Connexion: "Sign in",
        "E-mail, nom d’utilisateur ou téléphone": "Email, username, or phone",
        "s.kamga, patient@cardiorehab.cm ou +237 690 34 56 78":
            "s.kamga, patient@cardiorehab.cm, or +237 690 34 56 78",
        "Mot de passe": "Password",
        "Mot de passe oublié ?": "Forgot password?",
        "Rester connecté sur cet appareil": "Keep me signed in on this device",
        "Connexion en cours...": "Signing in...",
        "Nouveau patient ?": "New patient?",
        "Créer un compte": "Create an account",
        "Mot de passe oublié": "Forgot password",
        "Indiquez votre adresse e-mail pour recevoir un lien de réinitialisation sécurisé.":
            "Enter your email address to receive a secure password reset link.",
        "Adresse e-mail": "Email address",
        "nom@exemple.fr": "name@example.com",
        "Envoi en cours...": "Sending...",
        "Envoyer le lien de réinitialisation": "Send reset link",
        "Retour à la connexion": "Back to sign in",
        "Inscription contrôlée": "Controlled registration",
        "L’accès à Cardio Rehab s’effectue dans le cadre d’un suivi médical encadré.":
            "Access to Cardio Rehab is provided as part of supervised medical care.",
        Inscription: "Registration",
        "Inscription sur invitation médicale":
            "Registration by medical invitation",
        "Pour garantir la sécurité de votre dossier médical, votre compte est créé directement par votre cardiologue ou votre établissement de santé.":
            "To protect your medical record, your cardiologist or healthcare facility creates your account directly.",
        Prénom: "First name",
        Nom: "Last name",
        "Téléphone (optionnel)": "Phone (optional)",
        "Confirmer le mot de passe": "Confirm password",
        "Création du compte...": "Creating account...",
        "Créer mon compte": "Create my account",
        "Déjà inscrit ?": "Already registered?",
        "Nouveau mot de passe": "New password",
        "Choisissez un mot de passe robuste pour protéger votre espace médical.":
            "Choose a strong password to protect your medical account.",
        "Réinitialiser le mot de passe": "Reset password",
        "Mise à jour...": "Updating...",
        "Enregistrer le nouveau mot de passe": "Save new password",
        "Vérifiez votre adresse e-mail": "Verify your email address",
        "Cliquez sur le lien que nous venons de vous envoyer pour activer votre accès sécurisé.":
            "Click the link we just sent to activate your secure access.",
        "Vérification e-mail": "Email verification",
        "Un nouveau lien de vérification vient d’être envoyé à votre adresse e-mail.":
            "A new verification link has been sent to your email address.",
        "Renvoyer l’e-mail de vérification": "Resend verification email",
        "Installer l’application": "Install app",
        Installer: "Install",
        "Pour installer l’application sur votre iPhone ou iPad :":
            "To install this app on your iPhone or iPad:",
        "Touchez Partager dans Safari.": "Tap Share in Safari.",
        "Sélectionnez « Sur l’écran d’accueil », puis Ajouter.":
            'Select "Add to Home Screen", then tap Add.',
        Fermer: "Close",
        "L’installation n’a pas pu démarrer. Utilisez le menu de votre navigateur.":
            "Installation could not start. Use your browser menu instead.",
        "Mon tableau de bord": "My dashboard",
        "Votre espace de réadaptation": "Your rehabilitation space",
        "Bonjour {{name}}": "Hello {{name}}",
        "Vous progressez sur « {{title}} ».":
            "You are making progress on “{{title}}.”",
        "Suivez vos constantes quotidiennes et vos séances de réadaptation à votre rythme.":
            "Track your daily health readings and rehabilitation sessions at your own pace.",
        "Mes mesures du jour": "My readings today",
        Avancement: "Progress",
        "Programme actif": "Active program",
        "{{count}} séance(s) réalisée(s)": "{{count}} session(s) completed",
        "{{count}} séance(s) restante(s)": "{{count}} session(s) remaining",
        "Séances réalisées": "Sessions completed",
        "sur {{count}} planifiées": "of {{count}} scheduled",
        "Aucun programme actif": "No active program",
        Observance: "Adherence",
        "Régularité de votre suivi": "Consistency of your follow-up",
        Excellente: "Excellent",
        "À encourager": "Needs improvement",
        "Dernier poids": "Latest weight",
        "Relevé du {{date}}": "Recorded on {{date}}",
        "À renseigner": "Not recorded yet",
        "Tension & Pouls": "Blood pressure & heart rate",
        "Pouls au repos : {{value}} bpm": "Resting heart rate: {{value}} bpm",
        "Aucune mesure récente": "No recent readings",
        "Séance prévue aujourd’hui": "Today's planned session",
        "Exercices guidés avec chronomètre et échelle de Borg.":
            "Guided exercises with a timer and Borg scale.",
        "Planning du jour": "Today's schedule",
        "Aucune séance planifiée aujourd’hui": "No session scheduled today",
        "Profitez-en pour enregistrer vos mesures quotidiennes ou consulter votre prochaine séance.":
            "Use this time to record your daily readings or check your next session.",
        "Consulter mon planning": "View my schedule",
        "Intensité {{value}}": "Intensity {{value}}",
        "{{count}} exercices": "{{count}} exercises",
        Démarrer: "Start",
        Validé: "Approved",
        "Recommandations médicales": "Medical recommendations",
        "Conseils validés par votre cardiologue référent.":
            "Advice approved by your cardiologist.",
        "Aucune recommandation particulière publiée récemment.":
            "No specific recommendations have been published recently.",
        "Tableau de bord Cardiologue": "Cardiologist dashboard",
        "Poste de télésuivi cardiologique": "Cardiac monitoring station",
        "Tableau de bord clinique": "Clinical dashboard",
        "Supervisez votre file active de {{count}} patient(s), traitez les alertes prioritaires et suivez l’observance des programmes.":
            "Manage your active caseload of {{count}} patient(s), handle priority alerts, and monitor program adherence.",
        "Mes patients": "My patients",
        Programmes: "Programs",
        "File active": "Active caseload",
        "{{count}} patient(s) actif(s)": "{{count}} active patient(s)",
        "{{count}} séance(s) validée(s)": "{{count}} session(s) approved",
        "Patients suivis": "Patients under care",
        "{{count}} actifs en programme": "{{count}} active in a program",
        "Attention particulière": "Needs attention",
        "{{count}} alerte(s) ouverte(s)": "{{count}} open alert(s)",
        "Action requise": "Action required",
        "Tout est calme": "All clear",
        "Observance moyenne": "Average adherence",
        "{{count}} séances réalisées": "{{count}} sessions completed",
        "Alertes prioritaires": "Priority alerts",
        "Classées par niveau de criticité clinique.":
            "Sorted by clinical severity.",
        "Tout voir": "View all",
        "Aucune alerte ouverte": "No open alerts",
        "Tous vos patients sont actuellement dans leurs zones cibles.":
            "All your patients are currently within their target ranges.",
        "Timeline d’activité": "Activity timeline",
        "Dernières séances validées par vos patients.":
            "Latest sessions approved by your patients.",
        "Aucune séance réalisée récemment.": "No recent sessions.",
        "Administration — Tableau de bord": "Administration — Dashboard",
        "Console de pilotage SaaS": "SaaS control center",
        "Administration Cardio Rehab": "Cardio Rehab Administration",
        "Supervision analytique des établissements, équipes médicales, programmes et journaux d’audit.":
            "Analytics for facilities, medical teams, programs, and audit logs.",
        "Gérer les utilisateurs": "Manage users",
        Paramètres: "Settings",
        Utilisateurs: "Users",
        "{{count}} cardiologue(s)": "{{count}} cardiologist(s)",
        "Patients actifs": "Active patients",
        "{{count}} programme(s) actif(s)": "{{count}} active program(s)",
        Établissements: "Facilities",
        "Alertes ouvertes": "Open alerts",
        "Suivies par les cardiologues": "Monitored by cardiologists",
        "Séances réalisées (14 derniers jours)":
            "Sessions completed (last 14 days)",
        "Volume quotidien de séances validées par les patients":
            "Daily volume of sessions approved by patients",
        Séances: "Sessions",
        "Répartition des comptes par rôle": "Accounts by role",
        "Distribution des accès actifs sur la plateforme":
            "Distribution of active platform access",
        Comptes: "Accounts",
        "Journal d’activité récent": "Recent activity log",
        "Dernières opérations auditées sur la plateforme.":
            "Latest audited operations on the platform.",
        "Voir tout": "View all",
        "Aucune activité enregistrée pour le moment.":
            "No activity recorded yet.",
        "Accès rapides": "Quick access",
        "Raccourcis de gestion quotidienne.": "Daily management shortcuts.",
        "Gérer les cardiologues": "Manage cardiologists",
        "Gérer les établissements": "Manage facilities",
        "Catalogue d’exercices": "Exercise library",
        "Seuils cliniques & paramètres": "Clinical thresholds & settings",
        Notifications: "Notifications",
        "Mon suivi quotidien": "My daily tracking",
        "Renseignez chaque jour votre poids, vos constantes, vos traitements et votre ressenti.":
            "Record your weight, vital signs, medications, and how you feel each day.",
        "Mon pilulier du jour": "Today's medications",
        "Cochez chaque médicament pris aujourd’hui.":
            "Check off each medication you take today.",
        "Mesures du jour": "Today's readings",
        "En cas de variation importante, votre cardiologue est automatiquement alerté.":
            "Your cardiologist is automatically alerted if there is a significant change.",
        Date: "Date",
        "Poids du matin (kg)": "Morning weight (kg)",
        "Ex : 78.4": "e.g. 78.4",
        "Pouls au repos (bpm)": "Resting heart rate (bpm)",
        "Ex : 68": "e.g. 68",
        "Tension systolique (mmHg)": "Systolic blood pressure (mmHg)",
        "Ex : 122": "e.g. 122",
        "Tension diastolique (mmHg)": "Diastolic blood pressure (mmHg)",
        "Ex : 75": "e.g. 75",
        "Niveau de fatigue": "Fatigue level",
        Essoufflement: "Shortness of breath",
        "Traitement pris aujourd’hui": "Medication taken today",
        "Gonflement des chevilles": "Ankle swelling",
        "Symptômes éventuels ressentis aujourd’hui":
            "Symptoms experienced today, if any",
        "Observations personnelles (optionnel)": "Personal notes (optional)",
        "Sommeil, appétit, ressenti général...":
            "Sleep, appetite, general wellbeing...",
        "Enregistrement...": "Saving...",
        "Enregistrer mes mesures": "Save my readings",
        "Historique récent": "Recent history",
        "Vos 14 derniers relevés": "Your last 14 readings",
        "Aucun relevé enregistré.": "No readings recorded.",
        TA: "BP",
        FC: "HR",
        "Fatigue {{value}}/10": "Fatigue {{value}}/10",
        "Planning de vos séances prescrites par votre cardiologue.":
            "Schedule of sessions prescribed by your cardiologist.",
        "Séances à réaliser ({{count}})": "Sessions to complete ({{count}})",
        "Calendrier ({{count}})": "Calendar ({{count}})",
        "Historique ({{count}})": "History ({{count}})",
        "Aujourd’hui": "Today",
        "Prévue le {{date}}": "Scheduled for {{date}}",
        "Intensité : {{label}}": "Intensity: {{label}}",
        "Démarrer la séance": "Start session",
        "Aucune séance réalisée pour le moment.": "No sessions completed yet.",
        "Poids (kg)": "Weight (kg)",
        Systolique: "Systolic",
        Diastolique: "Diastolic",
        "Pouls (bpm)": "Heart rate (bpm)",
        "Score de Borg": "Borg score",
        Fatigue: "Fatigue",
        Téléphone: "Phone",
        "E-mail": "Email",
        Utilisateur: "User",
        Rôle: "Role",
        Statut: "Status",
        Actions: "Actions",
        Actif: "Active",
        Désactivé: "Disabled",
        "Dernière connexion": "Last sign-in",
        "Nouvel utilisateur": "New user",
        Rechercher: "Search",
        "Rechercher par nom, e-mail, téléphone...":
            "Search by name, email, or phone...",
        "Rechercher un patient...": "Search patients...",
        "Rechercher un patient par nom ou e-mail...":
            "Search patients by name or email...",
        "Tous les rôles": "All roles",
        "Tous les statuts": "All statuses",
        Actifs: "Active",
        "Tous les niveaux": "All levels",
        Priorité: "Priority",
        Sélectionner: "Select",
        Classe: "Class",
        "Molécule (ex: Bisoprolol)": "Medication (e.g. Bisoprolol)",
        "Dosage (ex: 5 mg)": "Dosage (e.g. 5 mg)",
        Créer: "Create",
        Modifier: "Edit",
        Enregistrer: "Save",
        "Enregistrer les modifications": "Save changes",
        Supprimer: "Delete",
        Archiver: "Archive",
        Exporter: "Export",
        Télécharger: "Download",
        Envoyer: "Send",
        Ajouter: "Add",
        "Navigation rapide": "Quick navigation",
        "Rechercher dans {{space}}...": "Search {{space}}...",
        "Aucun résultat trouvé.": "No results found.",
        Navigation: "Navigation",
        "Journaux d’activité": "Activity logs",
        "Traçabilité complète des opérations sensibles (sans exposition des valeurs médicales brutes).":
            "Complete traceability of sensitive operations without exposing raw medical values.",
        "Aucun événement enregistré": "No events recorded",
        "Les actions d’audit apparaîtront automatiquement ici.":
            "Audit actions will appear here automatically.",
        "Gestion des cardiologues": "Cardiologist management",
        Cardiologues: "Cardiologists",
        "Gérez les praticiens référents, leur numéro RPPS et leur rattachement hospitalier.":
            "Manage referring clinicians, their RPPS number, and hospital affiliation.",
        "Aucun cardiologue enregistré": "No cardiologists registered",
        "Ajoutez un premier cardiologue pour démarrer le suivi des patients.":
            "Add a cardiologist to start patient follow-up.",
        "Documents & Ressources cliniques": "Clinical documents & resources",
        "Documents & Ressources": "Documents & Resources",
        "Catalogue d’exercices prescriptibles et inventaire des documents médicaux privés.":
            "Prescribable exercise library and inventory of private medical documents.",
        "Gestion des établissements": "Facility management",
        "Centres hospitaliers, cliniques et services de réadaptation cardiaque.":
            "Hospitals, clinics, and cardiac rehabilitation services.",
        "Aucun établissement": "No facilities",
        "Ajoutez un établissement partenaire pour rattacher vos équipes.":
            "Add a partner facility to assign your teams.",
        "Supervision des patients": "Patient oversight",
        "Supervisez les affectations des patients aux cardiologues et établissements.":
            "Manage patient assignments to cardiologists and facilities.",
        "Aucun patient trouvé": "No patients found",
        "Aucun dossier patient ne correspond à votre recherche.":
            "No patient records match your search.",
        "Rôles & Permissions": "Roles & Permissions",
        "Contrôlez finement les autorisations serveur de chaque rôle (Spatie Permission).":
            "Manage server-side permissions for each role.",
        "Paramètres globaux": "Global settings",
        "Configurez les seuils médicaux d’alerte, la politique d’inscription et les rappels.":
            "Configure medical alert thresholds, registration policy, and reminders.",
        "Gestion des utilisateurs": "User management",
        "Créez, modifiez et contrôlez les accès de l’ensemble des comptes.":
            "Create, edit, and control access for all accounts.",
        "Aucun utilisateur trouvé": "No users found",
        "Essayez de modifier vos filtres de recherche ou créez un nouveau compte.":
            "Try changing your search filters or create a new account.",
        "Alertes cliniques": "Clinical alerts",
        "Suivez et traitez les dépassements de seuils et symptômes signalés par vos patients.":
            "Review threshold breaches and symptoms reported by your patients.",
        "Aucune alerte à afficher": "No alerts to display",
        "Aucune alerte ne correspond à vos filtres actuels.":
            "No alerts match your current filters.",
        "Notifications cliniques": "Clinical notifications",
        "Alertes automatiques et événements importants de votre file active.":
            "Automatic alerts and important events in your active caseload.",
        "Aucune notification": "No notifications",
        "Vous serez averti ici dès qu’une alerte clinique ou une activité importante survient.":
            "You will be notified here when a clinical alert or important activity occurs.",
        "Consultez les dossiers médicaux, l’observance et les constantes de vos patients attribués.":
            "Review medical records, adherence, and vital signs for your assigned patients.",
        "Aucun patient attribué": "No patients assigned",
        "Créez un premier dossier patient pour initier un programme de réadaptation.":
            "Create a patient record to begin a rehabilitation program.",
        "Bilan clinique": "Clinical report",
        Dossier: "Record",
        "Programmes de réadaptation": "Rehabilitation programs",
        "Créez des programmes personnalisés et générez automatiquement le planning de séances.":
            "Create personalized programs and automatically schedule sessions.",
        "Aucun programme créé": "No programs created",
        "Prescrivez un programme personnalisé à l’un de vos patients.":
            "Prescribe a personalized program for one of your patients.",
        "Registre de Screening": "Screening registry",
        "Registre de Screening (Annexe CRF)":
            "Screening registry (CRF appendix)",
        "Suivi des patients évalués par site (HGY, HCY, CHUY) pour le diagramme de flux.":
            "Track patients assessed at each site (HGY, HCY, CHUY) for the flow diagram.",
        "Aucune entrée de screening": "No screening entries",
        "Enregistrez les patients évalués pour calculer le taux de recrutement.":
            "Record assessed patients to calculate the recruitment rate.",
        "Questionnaire d’acceptabilité (S12)":
            "Acceptability questionnaire (W12)",
        "Questionnaire de fin de programme (S12)":
            "End-of-program questionnaire (W12)",
        "Votre avis aide l’équipe médicale à améliorer l’accompagnement Cardio Rehab.":
            "Your feedback helps the care team improve Cardio Rehab support.",
        "Consentement au télésuivi médical":
            "Consent to medical telemonitoring",
        "Avant de commencer, veuillez prendre connaissance de la protection de vos données de santé.":
            "Before you begin, please review how your health data is protected.",
        "Consentement médical": "Medical consent",
        "Vidéothèque & Exercices": "Exercise videos",
        "Vidéothèque & Fiches d’exercices": "Exercise videos & guides",
        "Consultez les consignes détaillées et démonstrations vidéo de chaque mouvement.":
            "Review detailed instructions and video demonstrations for each movement.",
        "Nutrition & Médicaments": "Nutrition & Medication",
        "Nutrition & Prise des médicaments": "Nutrition & Taking medication",
        "Conseils pratiques d’hygiène de vie adaptés à l’insuffisance cardiaque.":
            "Practical lifestyle advice tailored to heart failure.",
        "Mon profil médical": "My medical profile",
        "Synthèse de votre dossier cardiologique renseigné par votre équipe médicale.":
            "Summary of your cardiology record, maintained by your care team.",
        "Messagerie médicale": "Medical messaging",
        "Messagerie sécurisée": "Secure messaging",
        "Mes notifications": "My notifications",
        "Rappels de séances, alertes et messages de votre équipe médicale.":
            "Session reminders, alerts, and messages from your care team.",
        "Vos rappels de séances et recommandations apparaîtront ici.":
            "Your session reminders and recommendations will appear here.",
        "Mon programme de réadaptation": "My rehabilitation program",
        "Aucun programme actif pour le moment": "No active program yet",
        "Votre cardiologue préparera prochainement votre programme personnalisé.":
            "Your cardiologist will prepare your personalized program soon.",
        "Toutes vos séances planifiées sont terminées !":
            "All your scheduled sessions are complete!",
        "Félicitations pour votre régularité. Votre cardiologue pourra prolonger votre programme.":
            "Well done for staying consistent. Your cardiologist may extend your program.",
        "Ma progression": "My progress",
        "Suivez l’évolution de vos performances, de votre observance et de vos constantes.":
            "Track changes in your performance, adherence, and vital signs.",
        "Séances terminées": "Sessions completed",
        "Temps actif cumulé": "Total active time",
        "Borg moyen": "Average Borg score",
        "Zone cible : 11 – 14": "Target range: 11–14",
        "Évolution de mon poids (kg)": "My weight trend (kg)",
        "Suivi pondéral quotidien": "Daily weight tracking",
        "Tension artérielle & Pouls": "Blood pressure & Heart rate",
        "Évolution de vos constantes au repos":
            "Your resting vital-sign trends",
        "Effort perçu en séance (Borg)":
            "Perceived exertion during sessions (Borg)",
        "Échelle 6 à 20 — zone cible habituelle 11 à 14":
            "Scale 6–20 — usual target range 11–14",
        "Fatigue & Essoufflement (0–10)": "Fatigue & Breathlessness (0–10)",
        "Ressenti quotidien déclaré": "Daily self-reported symptoms",
        "Mon profil & sécurité": "My profile & security",
        "Gérez vos informations personnelles, votre mot de passe et vos sessions actives.":
            "Manage your personal information, password, and active sessions.",
        "Tout marquer comme lu": "Mark all as read",
        Voir: "View",
        "Échangez directement avec {{name}} (hors urgence médicale).":
            "Message {{name}} directly (not for medical emergencies).",
        "Messages chiffrés": "Encrypted messages",
        "Aucun message pour le moment": "No messages yet",
        "Posez une question non urgente à votre cardiologue sur votre programme ou vos exercices.":
            "Ask your cardiologist a non-urgent question about your program or exercises.",
        "Écrivez votre message à votre cardiologue...":
            "Write a message to your cardiologist...",
        "Envoi...": "Sending...",
        "Envoyer le message": "Send message",
        Lu: "Read",
        "Informations personnelles": "Personal information",
        "Nom complet :": "Full name:",
        "Date de naissance :": "Date of birth:",
        "Taille / Poids de référence :": "Height / Baseline weight:",
        "Contact d’urgence :": "Emergency contact:",
        "Cardiologue référent": "Primary cardiologist",
        "Tél : {{phone}}": "Phone: {{phone}}",
        "Aucun cardiologue référent attribué pour le moment.":
            "No primary cardiologist has been assigned yet.",
        "Diagnostic & Profil cardiaque": "Diagnosis & Cardiac profile",
        "FEVG : {{value}}%": "LVEF: {{value}}%",
        "Fréquence cardiaque max à l’effort :": "Maximum exercise heart rate:",
        "Antécédents médicaux": "Medical history",
        Allergies: "Allergies",
        "Mes traitements en cours": "My current medications",
        "Renseignés et mis à jour par votre cardiologue.":
            "Provided and updated by your cardiologist.",
        "Aucun traitement renseigné.": "No medications recorded.",
        "Documents médicaux partagés": "Shared medical documents",
    },
} as const;

type TranslationKey = keyof typeof translations.fr;
const englishTranslations: Record<TranslationKey, string> = translations.en;

i18n.use(initReactI18next).init({
    resources: {
        fr: { translation: translations.fr },
        en: { translation: englishTranslations },
    },
    lng: "fr",
    fallbackLng: "fr",
    keySeparator: false,
    interpolation: { escapeValue: false },
});

export type { TranslationKey };

export function translateText(key: string): string {
    const fallback = translations.fr[key as TranslationKey] ?? key;
    return String(i18n.t(key, { defaultValue: fallback }));
}

export function translateReactNode(node: ReactNode): ReactNode {
    if (typeof node === "string") {
        const text = node.trim();
        return text ? node.replace(text, translateText(text)) : node;
    }

    if (Array.isArray(node)) {
        return node.map(translateReactNode);
    }

    if (
        isValidElement<{ children?: ReactNode }>(node) &&
        node.props.children !== undefined
    ) {
        return cloneElement(node, {
            children: translateReactNode(node.props.children),
        });
    }

    return node;
}

export function useTranslation() {
    const { locale = "fr" } = usePage<SharedPageProps>().props;
    const activeLocale = locale === "en" ? "en" : "fr";
    const { t: translate, i18n: translator } = useReactTranslation();

    useEffect(() => {
        if (translator.resolvedLanguage !== activeLocale) {
            void translator.changeLanguage(activeLocale);
        }
        document.documentElement.lang = activeLocale;
    }, [activeLocale, translator]);

    const t = (
        key: string,
        values?: Record<string, string | number>,
    ): string => {
        const fallback = translations.fr[key as TranslationKey] ?? key;
        return String(translate(key, { defaultValue: fallback, ...values }));
    };

    return { t, locale: activeLocale };
}
