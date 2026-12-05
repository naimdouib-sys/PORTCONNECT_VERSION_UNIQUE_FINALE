# Port Management — Version d’évaluation / QA (entrée unique)

## A. Objectif et conditions

Cette archive contient le projet complet **sans refonte UI**. Les 14 CSS existants et les 20 images du catalogue ont été préservés. Elle introduit un dataset **PMQA exclusivement fictif**, des protections supplémentaires et des tests. Aucun mot de passe n'est intégré à cette archive.

**NE PAS effacer** l'ancien dossier Docker ni les volumes. **Ne jamais utiliser** `docker compose down -v`, `flush`, `migrate:fresh` ou supprimer les volumes PostgreSQL. Votre compte `admin`, vos utilisateurs, les permissions configurées et les vraies images doivent être conservés.

## B. Première mise à jour avec le jeu de données QA (Windows PowerShell)

1. Faites une copie/sauvegarde de la base si possible. Extraire ce ZIP dans **un nouveau dossier**.
2. Ouvrez Docker Desktop et attendez le démarrage du moteur.
3. Ouvrez PowerShell dans le sous-dossier **`port-management-ready`** du ZIP final (celui contenant `docker-compose.yml`, `update.ps1`).
4. Lancez :

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\INSTALL_FINAL.ps1
```

5. `INSTALL_FINAL.ps1` lance `update.ps1 -WithQA` puis `RUN_TESTS.ps1` automatiquement. Si vous préférez séparer l'installation et les tests, exécutez `update.ps1 -WithQA` puis `RUN_TESTS.ps1`.

6. Lorsque l'ancien dossier est demandé, collez le chemin **du projet actuellement actif** qui contient votre fichier `.env`. Exemple :

```text
C:\Users\naimd\OneDrive\Desktop\port-management-quais-societe-permissions\port-management-ready
```

*Ce chemin est un exemple : choisissez le dossier actif réel. Le script récupère `.env`, sauvegarde PostgreSQL + médias et reconstruit les conteneurs sans changer de volume.*

7. `-WithQA` crée 7 comptes fictifs, des agences, propriétaires, sociétés maritimes, clients, navires, cargaisons et factures. Les mots de passe aléatoires sont envoyés dans un CSV **privé sur votre PC**, hors du ZIP :

```powershell
explorer "$env:LOCALAPPDATA\PortManagementQA"
```

Si un mot de passe y apparaît vide avec statut `EXISTANT`, il n'a pas été modifié ; conservez le précédent. Pour les régénérer uniquement sur les 7 comptes QA :

```powershell
.\setup-qa.ps1 -ResetQaPasswords
```

**Tous les comptes QA sont non-superusers** (y compris `qa_admin` qui a le rôle Administrateur Système). Le compte superuser `admin` original reste distinct et n'est pas modifié.

## C. Tests automatiques sur VOTRE Docker

```powershell
.\RUN_TESTS.ps1
```

Ce script vérifie les containers, Django, migrations, tests Django avec base **de test séparée**, réponse API, refus des accès anonymes et existence des images liées à la base PostgreSQL. Les tests Django utilisent également `/tmp/port_management_test_media` et un cache mémoire, sans toucher aux fichiers de production.

**Si une commande échoue, n'annoncez pas PASS.** Copiez l'erreur des logs (jamais les mots de passe ni le contenu de `.env`). La mise à jour elle-même et le build React/Docker ne peuvent être validés que sur une machine possédant Docker et Internet.

## D. Tests manuels avant la soutenance

Consultez `QA_MANUAL_CHECKLIST.md`. Testez chaque espace métier, chaque formulaire création/édition, la persistance après actualisation, l'affichage des images, tous les boutons, le refus d'accès sans permission et le changement de mot de passe. **Les tests manuels n'ont pas encore été exécutés dans cet environnement d'audit.**

## E. Les fichiers utiles

- `QA_USERS_REFERENCE.csv` : noms, rôles, contacts factices, agences, sans mots de passe.
- `QA_DATA_REFERENCE.md` : clients, propriétaires, compagnies, navires et données fictives.
- `SECURITY_FINAL_REVIEW.md` : contrôles présents et limitations avant déploiement public.
- `QA_MANUAL_CHECKLIST.md` : formulaires/pages à tester dans le navigateur.
- `RUN_TESTS.ps1` : tests automatiques à exécuter dans Docker.
- `setup-qa.ps1` : import QA seul, réexécutable, avec rotation optionnelle des mots de passe QA.
- `update.ps1 -WithQA` : update + QA en une commande, avec backup.

## F. Risques résiduels / déploiement

Ce ZIP cible les essais **locaux** : Nginx écoute par défaut sur `127.0.0.1:8080`, en HTTP. **Ne l'exposez pas publiquement** sans HTTPS, domaine, configuration SMTP, revue des dépendances et pentest. Les JWT sont stockés en `localStorage` par le frontend existant : c'est un risque XSS à traiter lors d'une évolution d'authentification. Les comptes PMQA doivent rester dans une installation locale, jamais sur une base de production.

### Commande unique recommandée

Après extraction, dans PowerShell (dossier `port-management-ready`) :

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\INSTALL_FINAL.ps1
```

Cela lance backup, update, import QA, puis les tests automatiques sur votre Docker. En cas d’échec, ne supprimez pas l’ancienne version avant de diagnostiquer.
