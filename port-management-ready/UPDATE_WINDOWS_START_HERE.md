# UPDATE — Admin + ports originaux et ports mondiaux

## Ce qui change

- Correction du profil administrateur : la sidebar Admin s’affiche pour les superusers, pas celle des employés.
- Le compte administrateur existant garde le même mot de passe. S’il n’avait pas de rôle personnalisé, le rôle `Administrateur Système` est associé automatiquement.
- Les pages React `/admin/*` restent côté React ; l’interface native Django Admin a été déplacée à `/django-admin/`.
- 4 ports originaux de la base SQLite de l’été 2026 et leurs fichiers image exacts sont restaurés sans modification de leurs données existantes.
- 169 ports mondiaux supplémentaires sont créés dans la base PostgreSQL à leur premier lancement. 36 pays au catalogue, dont plusieurs ports majeurs de Tunisie, Italie, Espagne, France, etc.
- Les images des nouveaux ports sont des **illustrations IA génériques de ports**, et ne sont **pas des photographies de ces ports précis**. Les 4 images d’origine ont été copiées **sans altération**.
- Ports déjà ajoutés manuellement, permissions, rôles, utilisateurs, agences et anciennes images ne sont pas supprimés ou réinitialisés.
- `portsSlice.js` récupère toutes les pages API, ce qui permet de voir tous les ports et tous les pays malgré la pagination Django.
- Aucun fichier CSS existant modifié, aucune nouvelle bibliothèque UI.

## Mettre à jour votre installation EXISTANTE sous Windows

**Ne supprimez jamais les anciens volumes Docker ni l’ancien dossier avant d’avoir vérifié la nouvelle version.**

1. Décompressez le nouveau ZIP dans un **nouveau dossier**, sans écraser l’ancien dossier.
2. Laissez Docker Desktop ouvert avec les anciens conteneurs (version `port-management-fresh`).
3. Ouvrez **PowerShell** (pas CMD) à l’intérieur du nouveau dossier `port-management-ready`.
4. Pour autoriser le script uniquement dans cette session :

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

5. Lancez :

```powershell
.\update.ps1
```

6. Au premier lancement, le script vous demande le **chemin de l’ancien dossier `port-management-ready`**, celui où vous avez déjà fait `.\deploy.ps1` et `.\setup-db.ps1`. Exemple correspondant à votre installation :

```text
C:\Users\naimd\OneDrive\Desktop\port-management-tracking-reviewed\port-management-ready
```

Collez le chemin, puis Enter. Le script copie l’ancien `.env` contenant les secrets. Il refuse de continuer si le fichier est absent ou si le conteneur PostgreSQL correspondant est introuvable.

7. **Avant toute modification**, le script sauvegarde PostgreSQL (SQL) et `/app/media` dans le sous-dossier `backups/DATE-HEURE` puis exécute `docker compose up --build -d`, `manage.py check`, `seed_ports_catalog` et `ensure_admin_roles`.
8. Ouvrez **http://localhost:8080** et faites Ctrl+F5. Vérifiez `admin` puis `/admin/dashboard`, `/profile`, `/employee/ports`.

**IMPORTANT**: `setup-db.ps1` et `createsuperuser` ne sont PAS nécessaires pour mettre à jour : vous avez déjà le compte Admin et les rôles.

## Première installation neuve

Utilisez `.\deploy.ps1`, puis `.\setup-db.ps1` (seulement pour un projet avec base de données entièrement neuve). Le backend importe les ports automatiquement après migration.

## Remarques

- L’import est idempotent : exécuter la commande plusieurs fois ne remplace pas les images, permissions, noms ni coordonnées des ports existants.
- Les coordonnées catalogue sont des points approximatifs de port/ville destinés à l’affichage, pas à la navigation maritime.
- Il n’existe pas ici de test navigateur réel sous Docker ; vérifiez le rendu sur votre ordinateur et envoyez les logs s’il y a une erreur.
- Ne lancez jamais `docker compose down -v` : cela supprime les volumes de base de données.

### Vérification après déploiement

```powershell
docker compose ps
docker compose exec backend python manage.py seed_ports_catalog
docker compose exec backend python manage.py shell -c "from apps.companies.models import Port; print('Ports:', Port.objects.count())"
```

À la première installation sans autre port, le nombre attendu est **127** : les 4 anciens + 169 ports sélectionnés. Si vous avez ajouté des ports auparavant, le total peut être plus élevé.
