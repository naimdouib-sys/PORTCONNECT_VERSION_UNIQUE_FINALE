# PORT MANAGEMENT — VERSION FINALE (17 novembre 2026)

## Ce que cette version corrige

- `/employee/ports` : pagination 8/12/24 par page déjà existante, filtres, compteur et contrôles de pages.
- `/employee/port-space` et `/admin/port-space` : **pagination ajoutée** (9 ports/page), filtres réinitialisent la page, cercle bleu avec icône ancre, aucune position fictive « 2 ».
- Espace Port : API SQL groupée pour compter réellement les quais et positions; seuls les utilisateurs avec `view_docks` y accèdent.
- Profil Admin : mot de passe modifiable via l'API existante, toutes les erreurs de validation Django sont maintenant affichées (mot de passe actuel incorrect, trop court, trop courant, etc.). Test backend succès/échec effectué.
- Fleet : **2 bateaux historiques archivés**, `mehreziya` et `Electronics`, sont restaurés automatiquement si absents. Un bateau modifié dans la nouvelle base ne sera pas écrasé.
- Dashboard Admin : KPI, conteneurs, histogramme et statuts calculés depuis PostgreSQL. Création et suppression des enregistrements créés depuis le Dashboard sont persistées. Les noms des modèles et la CSS originale sont conservés.
- Dashboard Employee : navires enregistrés réels, notifications réelles, graphique mensuel de cargaisons réelles, erreurs de chargement visibles, liens invalides corrigés.
- Catalogue : 4 ports originaux + 169 ports supplémentaires, **maximum 5 ports par pays** (5 en Tunisie total, 5 Italie, 5 Espagne, 5 France). Singapour en a un, certaines autres zones en ont moins pour ne pas inventer de faux ports. Quelques nouvelles entrées sans coordonnées restent visibles dans le catalogue mais ne doivent pas être considérées comme géolocalisées.
- Le nettoyage retire seulement 4 anciens ports **importés par notre catalogue précédent** en Tunisie lorsque photos/coordonnées sont inchangées ET aucune relation opérationnelle n'existe. Toute modification ou référence bloque la suppression. Les ports personnels et 4 ports originaux sont préservés.
- Photos : 4 fichiers originaux préservés + 16 illustrations IA génériques réutilisées, pas de photos vérifiées de chaque port. Voir `PORT_IMAGES/PORT_IMAGES_MANIFEST.csv`.

## Mise à jour sur Windows — sans perdre ta base

1. **Conserve l'ancien dossier** et les Docker volumes.
2. Extrais ce ZIP dans un NOUVEAU dossier, par exemple `port-management-corrections/port-management-ready`.
3. Ouvre **PowerShell** dans le dossier avec `update.ps1` et `docker-compose.yml`.
4. Pour conserver les données réelles et ne pas ajouter d'exemples fictifs :

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\update.ps1
```

5. Quand demandé, colle le chemin du dossier `port-management-ready` de la version **installée actuellement**, par exemple :

```text
C:\Users\naimd\OneDrive\Desktop\port-management-ports-paginated\port-management-ready
```

**Ce chemin est un exemple : le bon dossier est celui qui contient ton `.env` actuel.** Si ton dernier déploiement a été fait depuis `port-management-admin-ports-updated`, utilise ce dossier. Le script vérifie que l'ancienne base est accessible et sauvegarde PostgreSQL + médias avant le rebuild.

6. `http://localhost:8080` puis `Ctrl + Shift + R` (force le rechargement). Ne lance pas `setup-db.ps1` une deuxième fois.

### Option pour remplir les dashboards avec données clairement FICTIVES

Si tu prépares une démonstration PFA et **acceptes des données fictives dans la DB**, exécute à la place :

```powershell
.\update.ps1 -DemoPortSpace
```

Le switch ajoute **10 quais fictifs + 30 postes fictifs** aux ports tunisiens et **3 conteneurs/cargaisons fictifs** pour présenter les dashboards. Tout est étiqueté `DEMO-*`, idempotent, et une alerte le précise dans les dashboards. **Ne pas activer sur une vraie instance de production.** Les anciens comptes et droits restent inchangés.

### Quand le mot de passe Admin ne change pas

Dans `/profile`, tape l'ancien mot de passe du compte connecté, puis un nouveau mot de passe robuste différent. L'application affiche maintenant la raison exacte renvoyée par Django. Le mot de passe n'est jamais prérempli, ni envoyé à l'assistant. `createsuperuser` n'est pas à relancer.

### Tester Coordinateur Opérations

1. Login avec le vrai compte Admin.
2. `Admin > Utilisateurs` : **ajouter un utilisateur Employee distinct**, choisir le rôle **Coordinateur Opérations**, et un mot de passe personnel. Ne remplace pas le rôle de l'Admin.
3. `Admin > Rôles` : vérifier qu'il a `view_ports`, `view_docks`, `view_voyages`, `view_arrivals`. Si tu as modifié ces permissions auparavant, elles ne seront pas remises à zéro.
4. Déconnecte-toi; connecte-toi avec l'Employee. `/employee/dashboard`, puis `/employee/ports` et `/employee/port-space`.

### Si tu vois encore l'ancienne interface

```powershell
docker compose ps
docker compose logs --tail=80 backend
```

Vérifie que tu as exécuté `update.ps1` depuis le NOUVEAU dossier (pas depuis l'ancien) et que l'update s'est terminée sans erreur. Les images sont embarquées, aucun téléchargement supplémentaire n'est nécessaire.

## Tests effectués / limites

- Django : 37 tests ciblés de sécurité, RBAC, Finance, ports, images, mot de passe, Dashboard Admin et import des bateaux **réussis sur SQLite isolée**.
- `makemigrations --check --dry-run` : aucun changement de schéma non déclaré.
- Syntaxe : 93 JS/JSX analysés sans erreur avec un parser local, Python OK.
- **Non fait ici** : build React/Docker sur ce système (dépendances npm Linux non mises en cache), tests de navigateur, migration contre une copie de ta vraie PostgreSQL Windows. Vérifie `update.ps1`, `docker compose ps` et pages après installation.
- **Important** : des indicateurs à 0 peuvent être corrects si tu n'as encore aucune arrivée, cargaison ou quai enregistré. On n'affiche plus d'indicateurs inventés en mode normal.
- Si une règle fiscale/administrative doit être appliquée, la configuration métier de Finance nécessite une validation spécifique.
