# PORT MANAGEMENT — INSTALLATION NEUVE (VERSION UNIQUE)

Cette archive contient tout le code React, Django, Docker, Nginx, PostgreSQL, Redis, images d'origine et illustrations, migrations, roles, permissions, catalogue, finances, QA, et scripts de tests, tires de la derniere archive livree.

## Installation sans aucun ancien projet

1. Demarrer Docker Desktop sous Windows.
2. Extraire ce ZIP **dans un nouveau dossier** (ne pas copier de `.env` ancien).
3. Ouvrir PowerShell dans le dossier `port-management-ready`.
4. Executer :

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\INSTALL_FROM_ZERO.ps1
```

Le script cree un projet Docker **independant**, `port-management-pfa-final-v1`, et de **nouveaux volumes PostgreSQL et medias**, sur http://localhost:8081. Il ne supprime RIEN des anciens projets. Il genere des secrets aleatoires et installe les sept roles de base, leur permissions initiales, les ports et photos, les quais publies et les exemples de bateaux, puis 7 comptes QA et des donnees fictives pour les essais. Il lance les tests. Les mots de passe ne figurent pas dans le ZIP.

## Identifiants

Ouvrir ensuite dans PowerShell :

```powershell
explorer "$env:LOCALAPPDATA\PortManagementQA"
```

Un fichier `qa-credentials-*.csv` contient les identifiants generes. **Ne pas le partager.** Tester `qa_admin`, `qa_operations`, `qa_flotte`, `qa_tracking`, `qa_cargo`, `qa_clients`, `qa_finance`. Ces comptes ont leurs roles specifiques : `qa_admin` est un administrateur de l'application par permissions, **pas un superuser Django**.

Pour creer votre propre superuser (facultatif) apres installation :

```powershell
docker compose exec backend python manage.py createsuperuser
docker compose exec -T backend python manage.py ensure_admin_roles
```

Le mot de passe ne s'affiche pas quand vous le saisissez.

## Questions frequentes

**J'ai deja un projet sur le port 8080 :** celui-ci utilise 8081. Les deux peuvent coexister.

**Je veux uniquement la nouvelle version :** verifiez d'abord son bon fonctionnement et sauvegardez les bases des anciens projets. Ne supprimez les anciens dossiers, images et volumes que manuellement, par projet exact, apres verification. Le script NE FAIT PAS cette suppression.

**Un test echoue :** l'installation peut etre faite mais n'est pas consideree validee. Envoyez la sortie PowerShell. Le test navigateur des formulaires reste necessaire, voir `QA_MANUAL_CHECKLIST.md`.

**Les bateaux suivent-ils des positions AIS reelles ?** Non, `AIS_MODE=disabled` par defaut; une source AIS autorisee est necessaire pour du live reel.

**Les photos montrent-elles le port exact ?** Seules les 4 anciennes photos du projet sont conservees telles quelles. Les images des ports mondiaux sont des illustrations generiques, pas des photos officielles.

**Production publique :** NON. Cette configuration est pour demonstration locale HTTP. Supprimer les comptes QA, activer HTTPS, configurer SMTP, faire audit externe et tests complets avant production.

## Commandes de base

```powershell
docker compose ps
docker compose logs --tail=100 backend
.\RUN_TESTS.ps1
```

Ne pas utiliser `docker compose down -v` si vous souhaitez conserver les donnees du projet.
