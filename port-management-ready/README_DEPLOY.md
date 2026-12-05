# PORT MANAGEMENT — Déploiement Docker (React + Django + PostgreSQL + Redis + Nginx)

> **MISE À JOUR DE VOTRE INSTALLATION EXISTANTE** : consultez en premier [UPDATE_WINDOWS_START_HERE.md](UPDATE_WINDOWS_START_HERE.md) et utilisez `update.ps1` pour garder l’ancien compte Admin, les permissions et le volume PostgreSQL. Ne lancez pas `setup-db.ps1` ni `createsuperuser` à nouveau.

> **UI inchangée** : Bootstrap, couleurs, CSS, disposition et composants existants conservés. Les nouveaux écrans Finance utilisent les mêmes classes Bootstrap. Pas de nouveau framework UI.

## Démarrage depuis le ZIP (Windows / Docker Desktop)

1. Extraire l'archive dans un dossier `port-management-ready`.
2. Ouvrir **PowerShell** dans ce dossier (là où se trouve `docker-compose.yml`).
3. Exécuter :

```powershell
.\deploy.ps1
```

Ce script crée `.env` avec **deux secrets aléatoires** si absent, puis exécute `docker compose up --build -d`. Il ne réinitialise **jamais** la base PostgreSQL. Au premier lancement, Django applique ses migrations, construit les fichiers statiques, Nginx attend les services prêts.

4. Ouvrir **http://localhost:8080**. Le port est lié par défaut à `127.0.0.1`, pas à Internet.
5. Créer un administrateur **seulement si la base est neuve** :

```powershell
docker compose exec backend python manage.py createsuperuser
```

6. Créer les rôles métier si nécessaire (commande idempotente) :

```powershell
docker compose exec backend python manage.py seed_roles
```

7. Contrôler les services et journaux :

```powershell
docker compose ps
docker compose logs --tail=100 backend
docker compose logs --tail=100 nginx
```

### Linux / macOS

```sh
chmod +x deploy.sh
./deploy.sh
```

### Mise à jour d'un déploiement EXISTANT — IMPORTANT

- **Ne jamais lancer** `docker compose down -v`, `migrate:fresh`, ni supprimer un volume PostgreSQL.
- Avant mise à jour, sauvegarder **PostgreSQL et `media_volume`**. Le projet Compose s'appelle désormais `port-management` : vérifier `docker volume ls` et `docker compose ls` pour confirmer que le volume existant est le bon.
- **Conserver** l'ancien `.env` en le recopiant à la racine de cette nouvelle extraction (sans le publier) et vérifier `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DJANGO_SECRET_KEY`. Un mot de passe DB différent empêchera la connexion à la base existante.
- Si le nom de projet Compose ou les noms de volumes ne correspondent pas à l'installation précédente, les données ne sont **pas** automatiquement migrées. Vérifier `docker volume inspect ...` avant tout démarrage. Les migrations `finance.0002` et `fleet.0002` conservent les données existantes ; prévoir une sauvegarde avant l'application.
- L'image embarque les images publiques originales sous `backend/media` pour une première installation, mais **les médias modifiés en production résident dans Docker volume**, à sauvegarder séparément.
- `docker compose up --build -d` reconstruit les images et réutilise les volumes existants du même projet.

## Connexion depuis un téléphone sur le même LAN

Modifier `.env` : `BIND_ADDRESS=0.0.0.0`, `FRONTEND_URL=http://IP_DU_PC:8080`, ajouter `IP_DU_PC` à `ALLOWED_HOSTS`, puis relancer `docker compose up -d`. **Pas d'exposition au réseau public en HTTP** : ce mode LAN est réservé aux tests internes sur réseau de confiance.

## Déploiement public avec HTTPS

Le démarrage par défaut est **local uniquement**. HTTPS exige un domaine et de vrais certificats TLS, que le ZIP ne peut pas fournir.

1. Définir dans `.env` : `ALLOWED_HOSTS=ton-domaine.tn,backend,...`, `FRONTEND_URL=https://ton-domaine.tn`, `PUBLIC_HTTPS=True`, `SECURE_SSL_REDIRECT=True`, `CSRF_TRUSTED_ORIGINS=https://ton-domaine.tn`.
2. Placer `fullchain.pem` et `privkey.pem` dans le dossier `certs/` sur le serveur (jamais dans Git/ZIP).
3. Lancer :

```sh
docker compose -f docker-compose.yml -f docker-compose.https.yml up --build -d
```

Ou utiliser un reverse proxy HTTPS existant devant l'instance locale, en sécurisant l'accès direct au port HTTP. Le fichier `nginx/https.conf` fournit la redirection HTTP → HTTPS, TLS 1.2/1.3 et HSTS. Vérifier la chaîne de confiance du certificat et votre domaine avant l'accès public.

## Paramètres obligatoires / optionnels

`.env.example` sert de modèle. **Ne pas committer `.env`**.

- `DJANGO_SECRET_KEY`, `POSTGRES_*` : secrets obligatoires ; générés au premier démarrage.
- `ALLOWED_HOSTS`, `FRONTEND_URL` : adapter au domaine/IP utilisé ; reset password utilise `FRONTEND_URL`.
- `AIS_MODE=disabled` : aucun GPS fictif injecté. `demo` crée des positions simulées **pour démonstration seulement**, `live` exige `AIS_API_URL` et `AIS_API_KEY` d'un fournisseur AIS réel (mapping de réponse à adapter à son contrat).
- Email : par défaut, les mails de reset vont dans `docker compose logs backend`, **pas** dans la boîte utilisateur. Pour la production, configurer `EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend`, `BREVO_SMTP_LOGIN`, `BREVO_SMTP_KEY`, `DEFAULT_FROM_EMAIL`, `EMAIL_HOST`.
- `ALLOW_PUBLIC_REGISTRATION=False` par défaut ; les comptes utilisateurs sont créés par l'admin.

## Finance

- Factures : brouillon → validation → encaissements manuels ; verrouillage des montants après validation.
- Paiements multiples et partiels, contrôle de dépassement du solde et interdiction de modifier/supprimer un paiement réalisé.
- KPI Finance agrégés depuis PostgreSQL ; génération PDF téléchargeable par utilisateurs Finance/Admin authentifiés.
- **Non inclus** : TVA et mentions légales spécifiques aux factures tunisiennes (données juridiques non fournies), numérotation réglementaire automatisée, rapprochement bancaire et passerelle de paiement. Le PDF produit est un **document interne de gestion** ; à compléter avant utilisation comme facture fiscale.

## Vérifications

```sh
# conteneur backend
docker compose exec backend python manage.py check --deploy
# migrations présentes
docker compose exec backend python manage.py showmigrations finance fleet
# Backend
# Sur hôte avec dépendances Python: DJANGO_SETTINGS_MODULE=config.test_settings python backend/manage.py test apps.finance.tests apps.core.tests.test_security_endpoints
# Frontend
cd frontend && npm ci && npm run lint && npm run build
```

`check --deploy` donne des alertes supplémentaires tant que HTTPS et le domaine ne sont pas configurés. Pour charge et sécurité, tester sur une copie de staging avec données fictives (pas sur production).

## Limites connues à vérifier dans l'environnement réel

- Le build Docker complet et le test navigateur interactif n'ont pas pu être lancés dans le contexte d'audit sans Docker ni accès npm/PyPI. **Exécuter les commandes et vérifier chaque écran sur votre machine**.
- Le tableau de bord Admin original comprend des données/illustrations **de démonstration** sur les conteneurs et l'occupation ; elles ont été volontairement laissées pour préserver strictement la présentation et les interactions existantes. Ne pas les présenter comme mesures d'exploitation réelles.
- Les JWT sont stockés dans `localStorage` par le frontend original. HTTPS, permissions backend, blacklist refresh et verrouillage des uploads améliorent la sécurité, mais une stratégie cookies HttpOnly + CSRF et une revue XSS restent recommandées avant un déploiement à haut risque.
- La politique complète des objets multi-agences demande une validation métier ; le téléchargement des documents est filtré par agence, mais certains listings opérationnels restent lisibles par tout employé authentifié.
- L'architecture reste un **monolithe modulaire** ; pas de microservices/Kubernetes ajoutés.

Voir `CHANGES_AND_TESTS.md` et `.github/workflows/ci.yml`.


## Restauration et catalogue de ports

Au démarrage Django importe automatiquement les 4 ports archivés (avec leurs 4 images originales identiques) et les 169 ports sélectionnés du catalogue mondial (16 illustrations génériques IA réutilisées localement). Les pays, noms et coordonnées approximatives sont listés dans `PORTS_CATALOGUE.csv`. **Ces illustrations ne sont pas des photos réelles de chaque port.** Les ports ajoutés par Admin et leurs photos ne sont jamais écrasés par le seed. Pour désactiver l’import automatique, mettre `PORTS_AUTO_SEED=0` dans `.env`.

Django Admin natif : `/django-admin/`; l’espace React `/admin/*` fonctionne maintenant en SPA.


## Dernières corrections (17/11/2026)

Voir **IMPORTANT_MISE_A_JOUR_ET_TESTS.md** pour le catalogue limité à 5 ports par pays, les 2 navires archivés restaurés, l’API et les dashboards réels, la nouvelle pagination de Espace Port, et l’option `-DemoPortSpace`.
