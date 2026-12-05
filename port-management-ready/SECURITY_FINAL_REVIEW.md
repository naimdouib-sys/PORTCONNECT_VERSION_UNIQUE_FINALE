# Revue sécurité — portée et limites

## Vérifications statiques effectuées sur ce paquet

- `DJANGO_SECRET_KEY` obligatoire ; `.env` réel non inclus dans ZIP.
- Django `DEBUG=False` par défaut et `ALLOWED_HOSTS` explicite.
- JWT signé; login limité par Nginx; refresh token blacklisté à la rotation.
- Les rôles/permissions sont vérifiés dans Django pour les ViewSets sensibles, non seulement via la sidebar React.
- La suppression de son propre compte via API Admin est interdite; un Admin non-superuser ne peut pas modifier un superuser.
- Docs PDF/images/docx limités en taille/extensions et signature vérifiée, téléchargement protégé (Nginx internal) et accès filtré par agence.
- ImageField `logo`/`port` limité à 5 MiB ; fichier image validé par Pillow au niveau Django.
- Ancienne commande `seed_users` contenant des mots de passe publics désactivée. Comptes QA à secrets aléatoires, non inclus dans le ZIP.
- Endpoint `/api/auth/register/` désactivé hors développement sans activation explicite.
- Aucun JavaScript `dangerouslySetInnerHTML` trouvé dans les sources frontend inspectées.
- Docker expose seulement Nginx sur loopback local par défaut; PostgreSQL et Redis ne sont pas publiés sur des ports hôte.

## Contrôles nécessitant exécution et preuve

- `RUN_TESTS.ps1` : tests Django en base séparée + API health/anonyme + médias DB, à lancer sur le Docker de l'utilisateur.
- Contrôle visuel des formulaires, navigation, responsive, images et erreurs JS via navigateur.
- Audit CVE des dépendances via `npm audit`, `pip-audit` ou scanners d'images Docker (nécessitent accès réseau/outils).
- HTTPS/HSTS, certificats et sécurité réseau pour toute exposition publique.
- Tests de charge et de concurrence avec instance de staging, pas sur une base de production.

## Risques résiduels reconnus

1. Le frontend conserve encore des JWT en `localStorage`: une XSS pourrait voler ces tokens. Privilégier architecture d'auth cookies HttpOnly/SameSite à terme (nécessite refonte coordonnée et tests CSRF).
2. Le serveur HTTP local n'a pas de TLS : ne pas utiliser les comptes QA sur Internet ni ouvrir le port 8080 publiquement.
3. Certains endpoints historiques conservent des contrôles de permissions basés sur rôles; la sécurité objet (agence/client) n'est pas uniforme partout. Tester les échanges d'IDs et les appels API par rôle avant toute production.
4. Le catalogue portuaire contient des illustrations non spécifiques aux ports, pas des photographies vérifiées de leurs installations. Ne pas les présenter comme preuves visuelles officielles.
5. Le nombre officiel de postes à quai n'indique pas leur occupation en temps réel.
6. Un jeu PMQA ajouté à la base de démo peut modifier les statistiques métier; le dataset est préfixé pour l'identifier mais la plupart des dashboards ne filtrent pas automatiquement ces données.
7. Même si le code est analysé, aucun pentest ni essai de navigateur réel n'a été réalisé dans l'environnement de génération de cette archive. **Ne pas promettre sécurité parfaite ou validation intégrale sans les sorties des tests de l'utilisateur.**
