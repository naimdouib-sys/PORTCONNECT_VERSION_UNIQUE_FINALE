# DATABASE — PREMIER LANCEMENT SUR WINDOWS

Cette variante garde les mêmes fichiers frontend, backend, CSS, Bootstrap, Nginx et modèles, mais utilise un nouveau projet Docker Compose (`COMPOSE_PROJECT_NAME=port-management-fresh`) afin de créer un **nouveau volume PostgreSQL** sans écraser le volume de l'ancienne installation.

## Important

- L'ancien ZIP contient `backend/db.sqlite3`, une **ancienne copie SQLite** avec quelques données. La configuration Docker originale, elle, utilise PostgreSQL. Le contenu de l'éventuelle base PostgreSQL existante sur votre ordinateur ne peut pas être vérifié à distance.
- La copie SQLite **n'est pas importée** dans ce nouveau PostgreSQL. Cette version repart de zéro et conserve l'ancienne base intacte. Si vous souhaitez récupérer les anciennes données, il faudra prévoir un import contrôlé plutôt que remplacer le volume.
- Ne copiez PAS l'ancien `.env` dans ce dossier de nouvelle installation. `deploy.ps1` génère des secrets pour la nouvelle base.
- L'interface existante ne change pas : aucun CSS/Bootstrap/style modifié pour cette variante.

## 1. Démarrer Docker Desktop

Attendre que Docker Engine soit actif.

## 2. Extraire le ZIP et ouvrir PowerShell dans le dossier `port-management-ready`

Il doit contenir `docker-compose.yml`, `deploy.ps1` et `setup-db.ps1`.

## 3. Construire images et créer la nouvelle base

```powershell
.\deploy.ps1
```

Le script génère `.env` depuis `.env.example`, et Docker démarre PostgreSQL, Redis, Django et Nginx. Django applique les migrations automatiquement. Nouveau projet Compose : `port-management-fresh`.

## 4. Configurer les rôles, permissions et votre compte Admin

Pour créer les rôles et votre compte, **sans ajouter de données métier fictives** :

```powershell
.\setup-db.ps1
```

Pour remplir aussi des ports, navires, voyages et clients fictifs afin de tester les écrans :

```powershell
.\setup-db.ps1 -Demo
```

Exécuter l'une OU l'autre option, normalement une seule fois. Le script vous demande de choisir username et password pour l'admin. Le password n'est pas fourni dans le ZIP. Ne lancez pas `seed_users` : il contient des identifiants de démonstration prédéfinis, inadaptés à la production.

Si vous souhaitez charger les données fictives **après** avoir créé l'admin :

```powershell
.\setup-db.ps1 -Demo -SkipAdmin
```

Les scripts seed ont été exécutés sur une base de test SQLite isolée (rôles, permissions et demo data), mais **pas testés sur votre moteur Docker/PostgreSQL ni au navigateur**.

## 5. Vérification

```powershell
docker compose ps
docker compose exec backend python manage.py showmigrations
docker compose logs --tail=50 backend
```

Ouvrir `http://localhost:8080` et se connecter avec l'administrateur créé.

## 6. Pour l'utilisation future

```powershell
docker compose stop
docker compose start
docker compose up --build -d
```

**Ne jamais lancer** `docker compose down -v` pour préserver PostgreSQL et fichiers uploadés.

Si `deploy.ps1` est bloqué par la politique PowerShell, utiliser pour CE lancement :

```powershell
powershell -ExecutionPolicy Bypass -File .\deploy.ps1
```

## Vieille base

Si vous souhaitez examiner l'ancienne PostgreSQL sur votre machine avant de continuer, exécutez `docker volume ls` et `docker compose ls`, et envoyez uniquement les noms/status affichés. N'envoyez jamais votre `.env` ni vos mots de passe.

## Gestion des rôles et permissions (conservée)

Les sept rôles standards et les permissions standards restent présents à la première initialisation. Le script de démarrage n'écrase pas les permissions définies dans Admin. Le fonctionnement détaillé et les limites sont dans `ROLES_PERMISSIONS_README.md`.
