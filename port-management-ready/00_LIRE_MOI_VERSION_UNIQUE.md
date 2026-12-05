# PortConnect — archive unique consolidée

Cette archive reprend intégralement PORT_MANAGEMENT_UNIQUE_INSTALLATION_NEUVE.zip (dernière des six archives, 17 novembre 2026 à 21:16). Le code Django/React, les images, les migrations et les tests sont inchangés. Ajouts : ce guide et UPDATE_EXISTING.ps1, pour conserver une installation existante. Les anciens guides historiques peuvent mentionner des scripts absents ; utiliser les commandes ci-dessous.

## A — L'application actuelle fonctionne déjà

Si elle utilise le code de cette version, ne pas réinstaller : garder son dossier actif (avec .env), ses conteneurs et ses volumes. Depuis ce dossier : `docker compose ps -a`, puis `docker compose exec -T backend python manage.py check`. Vérifier la page et les données. Garder cette archive comme source propre. Ne pas effacer le dossier actif (Nginx utilise un montage de fichier depuis ce dossier).

## B — Mettre à jour une installation existante en gardant les données

1. Ouvrir Docker Desktop, démarrer l'ancien projet. Vérifier l'espace disque libre : les nouvelles images et la sauvegarde nécessitent de la place.
2. Extraire l'archive dans un nouveau dossier. Ouvrir PowerShell dans son sous-dossier port-management-ready (sans .env).
3. Exécuter (remplacer le chemin par celui qui contient l'ancien .env et docker-compose.yml) :

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\UPDATE_EXISTING.ps1 -OldProjectPath 'D:\ancien\port-management-ready'
```

Le script identifie le projet Compose existant, vérifie les noms de volumes et les paramètres PostgreSQL, construit les images, suspend le backend et Nginx pour sauvegarder PostgreSQL et les médias, conserve le .env et le nom de projet, met à jour les services et lance les contrôles. Ne pas utiliser en production ou si d'autres programmes écrivent dans PostgreSQL pendant la sauvegarde. Le backup (dump au format pg_restore, médias, ancien .env) est conservé dans un dossier voisin PortConnect-backup-*. Il est confidentiel. Son catalogue est vérifié mais une restauration réelle n'a pas été testée ici. En cas d'échec, ne supprimer ni l'ancien dossier ni le backup ni les volumes. Si la migration a commencé, ne pas démarrer un ancien code contre la base migrée sans vérifier la compatibilité.

## C — Nouvelle installation locale indépendante (sans anciennes données)

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\INSTALL_FROM_ZERO.ps1
```

URL : http://localhost:8081. Projet Compose : port-management-pfa-final-v1. Il crée de nouvelles données fictives et des comptes QA, sans supprimer les anciens volumes. Les identifiants sont dans `$env:LOCALAPPDATA\PortManagementQA`. Ce script refuse les volumes déjà présents pour ce projet. Ne pas utiliser cette option pour récupérer les données existantes.

## D — Validation et nettoyage

```powershell
docker compose ps -a
.\RUN_TESTS.ps1
docker system df
```

Le conteneur frontend est un initialiseur : Exited (0) est normal. Les services backend, db, redis et nginx doivent être démarrés. Contrôler la connexion, les rôles, les ports/photos, les bateaux, les clients et les données d'origine selon QA_MANUAL_CHECKLIST.md. Après validation et sauvegarde, supprimer uniquement les cinq anciens ZIP et les anciens dossiers non actifs. Ne pas utiliser `docker compose down -v`, `docker volume prune` ou `docker system prune -a --volumes`. Si nécessaire, `docker image prune` nettoie les images dangling non utilisées, à examiner avant confirmation. Ne pas supprimer les autres projets Docker. Si l'espace manque, déplacer d'abord les anciennes archives vers un disque externe plutôt que de supprimer les données avant validation.

## Contrôles effectués pour cette consolidation

- Intégrité CRC des six ZIP : OK.
- Analyse AST de 165 fichiers Python : OK.
- Analyse syntaxique de 95 fichiers JS/JSX avec TypeScript : 0 erreur.
- YAML Compose : OK ; 20 images catalogue décodées : OK ; manifest npm et racine du lockfile cohérents.
- Syntaxe des scripts shell : OK.
- Non exécutés ici : PowerShell, Docker, build npm/pip, tests Django, restauration réelle, tests navigateur. Le moteur Docker et PowerShell sont absents et les registres npm/PyPI ne sont pas accessibles dans cet environnement. Le nouveau script Windows doit être validé sur la machine cible. Cette archive n'est pas une certification de fonctionnement ou de sécurité en production.
