# Plan de mise à niveau — `barberbook_backend` (NestJS 12 + Prisma 7)

Ce guide couvre les modules et corrections repérés lors de l’audit backend du 25/12/2026.

## 1. Hygiène immédiate
- Supprimer les dossiers `.backup-*` à la racine du dépôt (après vérification) :
  - `.backup-config-centralisation-20261210-151817`
  - `.backup-cors-20261210-154934`
  - `.backup-http-exception-filter-20261211-090827`
  - `.backup-response-interceptor-20261211-085734`
  - `.backup-validation-config-20261210-152554`
- *(Vérifié)* : `tsc --noEmit`, `prisma validate`, `migrate status`, `nest build`, `oxlint` (0 erreur / 0 warning) et `vitest` (56/56) passent tous. Les 4 occurrences de `any` dans `src/app.module.ts` sont des clés Joi légitimes (`'any.invalid'`) — ne pas modifier.
- Ajouter les rôles système dans `prisma/seed.ts` : `CLIENT`, `COIFFEUR`, `PROPRIETAIRE_SALON`, `ADMINISTRATEUR_SYSTEME` (`est_systeme: true`), et provisionner l’admin système uniquement via `.env` (jamais via `/auth/inscription`).

## 2. Modules NestJS manquants (modèles déjà présents dans `schema.prisma`)

| Module (`src/modules/...`) | Routes principales | Rôles autorisés |
|---|---|---|
| `salons` | `GET /salons`, `GET /salons/:id`, `POST /salons`, `PATCH /salons/:id` | Public (lecture actifs uniquement), `CLIENT`/`PROPRIETAIRE_SALON` (déclaration) |
| `dossiers-verification` | `GET /dossiers-verification/mon-dossier`, `POST /dossiers-verification/documents`, `POST /dossiers-verification/soumettre`, `GET /dossiers-verification/documents/:id/prive` | Responsable (son dossier uniquement) + `ADMINISTRATEUR_SYSTEME` (lecture sécurisée) |
| `notifications` | `GET /notifications`, `PATCH /notifications/:id/lire`, `PATCH /notifications/tout-lire` | Authentifié (filtré par `utilisateur_id`) |
| `paiements` | `POST /paiements`, `GET /paiements/reservation/:reservationId` | `COIFFEUR` / `PROPRIETAIRE_SALON` (mode `SUR_PLACE`, `ESPECES | ORANGE_MONEY | MTN_MOBILE_MONEY`) |
| `avis` | `POST /avis`, `GET /avis/coiffeur/:coiffeurId`, `PATCH /avis/:id/statut` | `CLIENT` (après `TERMINEE`), Public (publiés), `ADMINISTRATEUR_SYSTEME` (modération) |
| `favoris` | `GET /favoris`, `POST /favoris/:coiffeurId`, `DELETE /favoris/:coiffeurId` | Authentifié (`utilisateur_id`) |

### Règles de sécurité critiques — `dossiers-verification`
- Stocker les fichiers dans un bucket/répertoire **privé** (jamais en dossier statique public).
- Valider le `type_mime`, la taille (`taille_octets`) et les 5 catégories exclusives : `IDENTITE_RESPONSABLE`, `FACTURE_ELECTRICITE`, `PHOTO_FACADE`, `PHOTO_ENSEIGNE`, `PHOTOS_INTERIEUR` (2 à 3 fichiers).
- L’endpoint `/documents/:id/prive` vérifie obligatoirement `JwtAuthGuard` + soit propriétaire du salon, soit `ADMINISTRATEUR_SYSTEME`.

## 3. Nouveau module `admin` (`src/modules/admin`)
Protégé globalement par `@UseGuards(JwtAuthGuard, RolesGuard)` et `@Roles('ADMINISTRATEUR_SYSTEME')` :

- `GET /admin/dashboard` — compteurs globaux (salons actifs, réservations, clients, coiffeurs, dossiers en attente) + série 30j.
- `GET /admin/salons` — recherche & filtre par statut (`est_actif`, `statut_global`). *(Pas de création manuelle de salon).*
- `PATCH /admin/salons/:id/statut` — suspendre / réactiver (avec entrée `JournalAudit`).
- `GET /admin/dossiers` & `GET /admin/dossiers/:id` — liste et détail avec documents privés.
- `PATCH /admin/dossiers/:id/decision` — `APPROUVER` (active le salon), `CORRECTIONS_DEMANDEES` (motif obligatoire), `REJETER` (motif obligatoire) + notification au responsable + entrée `JournalAudit`.
- `GET /admin/utilisateurs` — recherche par nom, téléphone, email, salon. *(Pas de création manuelle d’utilisateur ni d’admin).*
- `PATCH /admin/utilisateurs/:id/statut` — activer / suspendre / désactiver (incrémente `version_jeton` pour révoquer immédiatement le JWT + `JournalAudit`).
- `GET /admin/reservations` — supervision filtrée par statut et salon.
- `GET /admin/audit` — lecture paginée de `JournalAudit`.
- `GET /admin/statistiques?periode=30j|3m|1a` — agrégations SQL.
- `GET /admin/parametres` & `PATCH /admin/parametres` — lecture/mise à jour de `ParametrePlateforme`.

## 4. Règle anti-auto-réservation (à vérifier côté `reservations.service.ts`)
- Lors de la création d’une réservation (`POST /reservations`), refuser avec `400 Bad Request` si `client.telephone === coiffeur.utilisateur.telephone` ou `client.id === coiffeur.utilisateur_id`.
