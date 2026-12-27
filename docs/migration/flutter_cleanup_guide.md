# Guide de nettoyage et d’évolution — `barberbook_mobile_app` (Flutter)

Basé sur l’audit frontend du 25/12/2026 (`GoRouter`, `http`, `flutter_secure_storage`, `toastification`).

## 1. Images de démonstration dans `accueil_page.dart`
- Les 7 URL détectées dans `lib/features/accueil/presentation/pages/accueil_page.dart` (lignes 100–148) sont des **URL d’images Unsplash** (pas des endpoints API).
- Les remplacer par des assets locaux authentiques (coiffeurs noirs / salons africains modernes) dans `assets/images/` pour un rendu cohérent et hors-ligne.
- Conserver tous les endpoints API centralisés dans `lib/core/network/api_endpoints.dart` (en miroir de `BACKEND_ENDPOINTS`).

## 2. Qualité et tests (`flutter analyze` = 0 problème)
- *(Vérifié)* : aucun vrai `TODO / FIXME` dans `lib/` (les occurrences étaient `.toDouble()`, `'todo'` et `todoPaint`).
- **Correction requise** : `test/widget_test.dart` (ligne 10) échoue car il cherche l’ancien texte `'Bienvenue sur BarberBook'`. Le mettre à jour pour tester le vrai widget d’accueil actuel.

## 3. Modules Flutter à ajouter pour atteindre la parité V3.0 + Admin
- `lib/features/salons/` — catalogue, détail, recherche.
- `lib/features/declaration_salon/` — parcours de déclaration avec envoi des **5 catégories exclusives de justificatifs privés** (CNI/électeur, facture EDG, façade, enseigne, 2–3 photos intérieures) et suivi de statut (`EN_ATTENTE`, `CORRECTIONS_DEMANDEES`, `VALIDE`, `REFUSE`).
- `lib/features/notifications/` — centre de notifications + badges non lus.
- `lib/features/paiements/` — enregistrement sur place (`ESPECES`, `ORANGE_MONEY`, `MTN_MOBILE_MONEY`).
- `lib/features/responsable/` — tableau de bord, statistiques, autorisations coiffeurs, gestion équipe.
- `lib/features/admin/` — les 10 écrans d’administration (`dashboard`, `dossiers`, `dossier_detail`, `salons`, `utilisateurs`, `reservations`, `notifications`, `statistiques`, `audit`, `parametres`) sans création manuelle de salon, d’utilisateur ni d’admin.

## 4. Règles métier & sécurité à conserver côté Flutter
- Aucune bascule directe `COIFFEUR / PROPRIETAIRE_SALON / ADMIN_SYSTEME` → `CLIENT` (déconnexion obligatoire préalable).
- Filtrer la liste des coiffeurs lors d’une réservation client si leur numéro correspond à celui de l’utilisateur connecté (anti-auto-réservation).
- Logo officiel unique sur toutes les pages et drawer identique quel que soit le profil.

## 5. Tests automatisés
- Ajouter des tests unitaires et widgets au-delà de `test/widget_test.dart` :
  - Sérialisation/désérialisation des modèles (`ReservationModel`, `PrestationModel`, `TacheModel`, `DossierSalonModel`).
  - Gestion des erreurs API (`401` déconnexion token révoqué, `403` accès refusé).
  - Garde anti-auto-réservation sur la liste des coiffeurs.
