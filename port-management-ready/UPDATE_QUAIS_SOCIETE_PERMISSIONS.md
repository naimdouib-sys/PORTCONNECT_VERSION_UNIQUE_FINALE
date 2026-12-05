# Mise à jour — Quais référencés, paramètres Société et alertes d'accès

Version basée sur **port-management-correctifs-final.zip**. Cette archive contient **l'ensemble du projet**, pas uniquement un patch. Les styles CSS et les images déjà présentes sont conservés.

## 1. Installation sur Windows — conserver la base actuelle

1. Ne supprimez ni l'ancien dossier ni les volumes Docker.
2. Extrayez la nouvelle archive dans un **nouveau dossier**.
3. Ouvrez **Docker Desktop** et **PowerShell** dans le sous-dossier `port-management-ready` du nouveau projet (celui qui contient `update.ps1`).
4. Exécutez :

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\update.ps1
```

5. À la demande `Collez le chemin du dossier ... ancienne version`, collez **le chemin du dossier `port-management-ready` que vous utilisez actuellement**, et où se trouve votre `.env` (par exemple dans `port-management-correctifs-final\port-management-ready`). **Ne copiez pas `.env.example` à sa place**.
6. Le script contrôle les conteneurs, sauvegarde PostgreSQL et les médias, recopie la configuration, reconstruit les images, applique les migrations au démarrage, et lance `seed_ports_catalog`, `seed_verified_quays` et la vérification des rôles. Il garde le même `COMPOSE_PROJECT_NAME` et réutilise le volume PostgreSQL existant.
7. Ouvrez `http://localhost:8080` et faites `Ctrl + Shift + R`.

**Ne lancez PAS** `docker compose down -v`, `docker volume prune`, ni `setup-db.ps1` pour cette mise à jour. Gardez le dossier `backups/` généré par `update.ps1`.

## 2. Paramètres de la société — test

Connectez-vous avec le superutilisateur, ouvrez **Admin → Paramètres de la société**, entrez Nom, Adresse, Téléphone et Email puis cliquez **Enregistrer les modifications**. La page effectue désormais `PATCH`, puis relit les données par `GET` et compare les valeurs. Les champs restent renseignés. Rechargez la page : les données doivent toujours être visibles. En cas d'échec, le formulaire garde ce que vous avez saisi et affiche une erreur plutôt que d'effacer silencieusement les champs.

Test backend ajouté : GET → PATCH → GET, et refus de mise à jour par un employé.

## 3. Refus des permissions — test

Connectez-vous avec un **vrai compte employé distinct du compte superutilisateur**. Essayez d'appeler une action pour laquelle le rôle n'a pas le droit d'écriture (p. ex. création/modification d'un quai sans `manage_docks`). Quand l'API renvoie HTTP **403**, une notification Bootstrap apparaît : **« Accès refusé ... »**. L'ouverture directe d'une page non autorisée présente déjà « Accès refusé », avec texte clarifié.

Le contrôle réel reste dans Django : une notification n'accorde jamais de permission.

## 4. Quais : ce qui est importé, ce qui NE l'est PAS

Le champ `reference_berth_count` contient le **nombre total de postes à quai annoncé dans une source publique**, séparément de la table `Dock` et de ses états (`available`, `occupied`, `maintenance`). `reference_berth_source` conserve son URL.

Source : **Ministère tunisien du Transport** — https://www.transport.tn/fr/maritime/presentation

| Port présent dans votre catalogue | Total référencé | Remarque |
|---|---:|---|
| `Port de La Goulette` | 10 | Donnée ministérielle |
| `Port de Radès` | 11 | Donnée ministérielle |
| `bizerte` | 12 | Chiffre publié pour **Bizerte–Menzel Bourguiba** (ensemble portuaire) |
| `port sousse` | 7 | Donnée ministérielle |
| `port sfax` | 15 | Donnée ministérielle |

La commande `seed_verified_quays` ajoute ces **5 totaux** à la base uniquement s'ils ne sont pas déjà renseignés. Elle peut être relancée : elle ne remplace pas les valeurs personnalisées, ne supprime aucun port et **ne crée pas de faux quais disponibles/occupés**. Le champ reste vide pour les **168 autres ports**, tant qu'aucun nombre comparable et sourcé n'est trouvé. Voir `PORTS_QUAIS_REFERENCES.csv` : les références manquantes sont explicitement signalées `À vérifier`.

**Ne confondez pas** les totaux publiés (infrastructure théorique) avec les quais *opérationnels* enregistrés dans votre application, ni avec la disponibilité en temps réel. Les écrans Espace Port et Détail Port affichent le total de référence séparément des quais opérationnels.

Si vous souhaitez ensuite saisir les **noms, capacités, dimensions et états réels** de chaque quai, il faudra des documents portuaires officiels plus précis. Nous n'inventons ni les numéros exacts ni les états d'occupation.

## 5. Contrôles exécutés et limites

- Tests automatisés Django sur **SQLite isolée**, pas la vraie base Docker : 26 tests de non-régression réussis dans la sélection Accounts / Companies / RBAC / Ports.
- Le test « société persistante après sauvegarde » et le test « utilisateur non autorisé ne peut pas écrire » sont inclus.
- `makemigrations --check --dry-run` : aucun changement manquant ; migration ajoutée `companies/0004_port_reference_berths.py`.
- Les **14 CSS** sont identiques, octet par octet, à l'archive précédente.
- Aucun Build Docker ni test visuel Playwright n'a été exécuté dans cet environnement. Votre premier lancement via `update.ps1` validera Docker, le build React et PostgreSQL réels. En cas d'échec, envoyez le texte de PowerShell.
