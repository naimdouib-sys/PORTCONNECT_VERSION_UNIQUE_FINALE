# Port Management — Rapport de livraison

## Contraintes respectées

- Aucune modification globale des styles CSS ou des couleurs/branding.
- Bootstrap et React-Bootstrap d'origine, sans ajout d'un framework UI.
- Pages originales et composants conservés ; Finance est regroupé sous `features/finance/pages/` avec les mêmes cartes et styles Bootstrap.
- Les données PostgreSQL et médias Docker existants ne sont pas supprimés par les scripts de déploiement.

## Modifications effectuées

- Django : secret obligatoire, CORS restrictif, CSRF/HTTPS configurables, limitation de débit DRF, validation mot de passe, reset sans énumération de comptes, suppression des logs de mots de passe, désactivation de l'inscription publique par défaut, logout blacklist refresh.
- Permissions : rôle vérifié pour les suppressions ; écritures opérationnelles conditionnées au rôle ; Finance séparé, administrateurs autorisés ; documents privés téléchargés via une URL authentifiée.
- Finance : calcul Decimal + poids kg/g/tonnes, factures non supprimées par effet cascade depuis Client/Cargo, modifications réservées aux brouillons, validation explicite, paiements multiples et partiels, solde, erreurs de dépassement, dashboards, PDF interne. Migration `finance.0002`.
- Fleet/tracking : API `at-sea` corrigée (origin_port), requêtes dernière position indexées, ticket WebSocket temporaire avec vérification utilisateur, Redis partagé, socket même origine avec WSS si HTTPS, envoi positions JSON numériques, correction des Redux reducers et carte de suivi. Migration `fleet.0002`.
- Opérations : validation de longueur `loa` et des dimensions, chevauchements lors de PATCH/confirm, verrou PostgreSQL du poste durant l'enregistrement, horaires de début/fin.
- React : URLs API normalisées, suppression `localhost` codé en dur, corrigé pages/services problématiques, route `/employee/reservations`, correction de l'extension double `ShippingCompanyFormModal.jsx.jsx`, suppression des faux fallback KPI Fleet, Admin notifications mark_as_read, suppression de variables inutilisées/bugs de lint, même rendu UI conservé.
- Infra : Docker Compose services PostgreSQL, Redis, backend Django ASGI/Gunicorn, frontend build one-shot, Nginx reverse proxy/API/WebSocket, santé DB/Redis, volumes persistants ; variante TLS avec certificats du serveur, scripts Windows/Linux pour secrets et build.

## Tests réellement exécutés (environnement d'audit)

- `python -m compileall` sur l'arborescence backend : OK.
- Django `manage.py check` avec `config.test_settings` (SQLite isolé) : OK.
- Django `makemigrations --check --dry-run` : NO CHANGES DETECTED.
- Django test suite ciblée `apps.accounts.tests.test_seed_roles apps.core.tests.test_permissions apps.core.tests.test_security_endpoints apps.finance.tests` : **15 tests OK**.
- ESLint React : **0 errors, 0 warnings** (configuration `set-state-in-effect` désactivée temporairement pour protéger le comportement actuel des effets impératifs).
- Babel JSX parser : **93 fichiers source JS/JSX** parse OK ; **185 imports locaux** existent.
- Docker Compose YAML validé avec PyYAML : OK.
- Nginx `nginx -t` local (configuration HTTP et TLS avec upstream/certificat de test) : OK.

## Non testés

- Docker Compose réel : Docker indisponible dans l'environnement d'audit.
- Build Vite complet sous Linux : archive `node_modules` originale issue de Windows ; ses bindings natifs Linux manquent ; l'image Docker téléchargera les dépendances Linux via `npm ci`.
- Application en navigateur, UX visuelle, taux de charge, tests de concurrence sur PostgreSQL, authentification réelle SMTP/AIS : nécessitent staging complet chez le propriétaire.
- Certificats HTTPS publics : domaine et certificats non fournis.

## Recommandation avant mise en production

Vérifier le nom et l'origine des volumes de l'installation existante, sauvegarder DB/media, démarrer sur staging, tester login des 3 espaces Admin/Employee/Finance, créer/valider une facture, enregistrer deux paiements partiels, télécharger PDF, tester tracking WS et permissions sur comptes réels, activer HTTPS+SMTP, puis seulement déployer sur production.


## 2026-11-17 — Admin profile + port catalogue

- ProfileLayout: superusers route to AdminLayout, even without custom role.
- Profile: removed fictional default role/date and displays Admin for Django superusers.
- Django management command `ensure_admin_roles` assigns default Admin role only when a superuser has no role.
- React `/admin/*` routes no longer conflict with Nginx/Django native admin (moved to `/django-admin/`, including HTTPS conf).
- Preserved 4 original historical ports and 4 exact image bytes.
- Added 123 international ports across 36 countries, with 16 generic AI-generated illustrative thumbnails (not actual port photos), city-level approximate coordinates.
- Import command `seed_ports_catalog` automatically runs after migrations; no overwriting existing rows or images.
- Port API supports up to 250 per page and frontend automatically loads all pages to support filters and counts.
- `update.ps1` reuses original `.env`, backs up DB/media, never removes volumes, rebuilds Docker.
- New Django tests: `apps.companies.tests_port_catalog` (to run in Docker).
- Local checks executed: Python compileall, JSX/JS parse with TypeScript, catalogue uniqueness/coordinates, original SHA256 image equality, JPEG integrity.
- Docker build / Django test suite in actual containers: NOT executed in this environment; user must run on local Docker Desktop.
