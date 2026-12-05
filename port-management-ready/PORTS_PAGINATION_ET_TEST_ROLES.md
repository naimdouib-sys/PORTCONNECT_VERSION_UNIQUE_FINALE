# Mise à jour Ports + test Employee

## Contenu
- Page `employee/ports` : pagination compacte, 8/12/24 cartes par page, tri, filtre pays/positions, recherche sensible aux accents, état vide, remise à zéro des filtres.
- Correction de l’icône ancre (cercle bleu conservé avec SVG intégré, sans dépendance supplémentaire).
- Suppression des faux « 2 positions » par défaut : seules les positions réellement enregistrées sont comptées.
- Correction du KPI : « Ports géolocalisés » reflète les enregistrements avec latitude/longitude ; l’ancien modèle ne possède pas de champ `status`.
- Images originales préservées, illustration génériques fournies dans le sous-dossier `PORT_IMAGES/`. Elles sont déjà importées automatiquement par le backend.
- Correction `Sidebar` : un utilisateur sans menu autorisé ne voit plus le menu Employee complet par défaut. Un superuser qui ouvre explicitement `/employee` peut visualiser l’espace Employee sans changer de rôle, mais ce n’est PAS un test RBAC d’employé.
- Aucun changement des 14 fichiers CSS d’origine, aucune nouvelle bibliothèque, aucun changement automatique aux rôles/permissions.

## Mise à jour SANS perdre la base existante
1. Extraire le ZIP dans un dossier **différent** de l’ancien.
2. Ouvrir Docker Desktop.
3. Dans PowerShell, entrer dans le nouveau sous-dossier `port-management-ready`.
4. `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`
5. `.\update.ps1`
6. Si demandé, donner le chemin de l’ANCIEN dossier `port-management-ready`, qui contient `.env`. Ne PAS exécuter `setup-db.ps1` ni `docker compose down -v`.
7. Attendre le backup et le build ; ouvrir `http://localhost:8080/employee/ports` puis Ctrl+F5.

## Tester le vrai rôle Coordinateur Opérations
1. En Admin, ouvrir `http://localhost:8080/admin/users`.
2. Créer un **nouvel utilisateur de test** distinct de `admin` (exemple: `coord_test`) avec mot de passe personnel et rôle `Coordinateur Opérations`.
3. Déconnexion du compte admin, connexion avec `coord_test`. Vous arrivez sur l’espace Employee ; `view_ports` permet d’ouvrir Ports.
4. Tester les menus / appels API autorisés. Les changements de permissions se font en Admin > Rôles, pas en modifiant le code.
5. Ne jamais transformer le compte `admin` superuser en compte de test : il bypass les permissions et ne permet pas de vérifier la sécurité.

## Validation rapide
`docker compose ps`
`docker compose exec backend python manage.py seed_ports_catalog`
`docker compose exec backend python manage.py shell -c "from apps.companies.models import Port; print(Port.objects.count())"`

Le build réel Docker et la vérification navigateur doivent être confirmés sur le PC.
