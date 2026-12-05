# Rôles et permissions — mode conservateur (RBAC)

## Ce qui ne change PAS

- Les pages Admin **Users**, **Roles**, **Permissions** et **AdminLayout** restent celles du projet original, sans changement de JSX/CSS.
- Les **7 rôles standards** gardent leurs noms exacts et leurs autorisations initiales au **premier** chargement. Un rôle standard ne peut pas être supprimé ou renommé par mégarde, mais **ses permissions restent modifiables** dans Admin > Roles.
- L’Admin peut créer des rôles supplémentaires et affecter un rôle à chaque employé dans Admin > Users. Tous les employés avec le **même rôle** héritent des mêmes permissions. Pour des droits différents, créer un rôle personnalisé.
- Les **40 permissions standards** ont les mêmes codenames, qui sont protégés contre renommage/suppression accidentels (leur libellé reste modifiable).

## Protection contre réinitialisation des droits

- `seed_roles` utilise `get_or_create` : ni suppression ni réécriture des rôles personnalisés.
- `seed_permissions` crée uniquement les permissions standards manquantes et **n'écrase jamais les relations rôle-permission une fois initialisées**.
- La migration `accounts.0002_preserve_role_permissions` marque les rôles déjà présents comme initialisés, pour préserver leurs attributions sur une base existante.
- Les migrations ne créent aucun utilisateur à mot de passe prédéfini. `setup-db.ps1` propose `createsuperuser` interactif.
- **Ne lancez pas `seed_users` : c'est un ancien script de comptes de démonstration avec mots de passe connus, non requis pour l'installation.**

## Application des permissions

- Backend : permissions par codename consultées dans la base à chaque accès aux API métier (Finance, Fleet, Tracking, Clients, Cargo, Operations, Companies, Partners, Documents).
- Frontend : mêmes pages et styles ; les routes métier et menus de l'espace Employé/Finance ne montrent plus les pages sans autorisation. Les pages Admin ne changent pas.
- Les endpoints d'administration restent réservés aux Administrateurs. Certaines ressources de profil/statistiques et l'identité de société restent consultables avec une simple authentification, comme avant.
- La création d'un codename totalement nouveau dans Admin > Permissions ne crée pas automatiquement une opération technique : les actions de l'API doivent être reliées à ce codename côté Django.

## Première installation Docker (Windows)

```powershell
.\deploy.ps1
.\setup-db.ps1
```

Pour des exemples métier factices (ports, navires, etc.), utiliser plutôt ` .\setup-db.ps1 -Demo `.

Sur une base existante, **sauvegarder d'abord la base**. Après mise à jour, la migration préserve les rôles et leurs droits déjà attribués. Ne jamais utiliser `docker compose down -v`.

## Vérifications techniques de la modification

- 22 tests Django ciblés exécutés avec SQLite isolé : réussis.
- Migration depuis un ancien rôle simulé et ses permissions vers `accounts.0002` : droits conservés.
- 93 fichiers JS/JSX parsés ; ESLint sans erreurs.
- CSS (14 fichiers) et écrans Admin principaux (4 fichiers) comparés octet par octet à l'archive précédente : identiques.
- Docker build, PostgreSQL réel, end-to-end navigateur : **non exécutés dans cet environnement**, à tester localement.
