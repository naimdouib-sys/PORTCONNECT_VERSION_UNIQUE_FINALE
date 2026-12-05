# Vérification utilisateur après `docker compose up --build -d`

Les 15 tests unitaires/API et la validation JSX ne remplacent **pas** un vrai parcours navigateur. Sur l'installation staging, se connecter avec des comptes de test représentant chaque rôle et cocher :

- [ ] Login, refresh token après 30 min, logout et refus de l'ancien refresh token.
- [ ] Admin : dashboard, utilisateurs, rôles, permissions, agences, ports, partenaires, clients et audit logs.
- [ ] Employee : dashboard, fleet, tracking WS, arrivals, voyages, clients, agencies, cargo/products, maintenance, port space, partners, réservations.
- [ ] Finance : dashboard indicateurs réels, liste factures, filtre, pagination, création brouillon avec kg puis tonnes, validation, consultation détail et export PDF.
- [ ] Finance : premier paiement partiel, deuxième paiement complétant la facture, refus d'un paiement supérieur au solde ; refus de modifier une facture validée.
- [ ] Permissions : salarié non autorisé ne peut pas DELETE des agences, clients, cargaisons, rôles, factures, documents d'une autre agence.
- [ ] Tracking : pas de WebSocket pour utilisateur anonyme, ticket autorisé pour Responsable Tracking, mise à jour GPS reçue, fermeture reconnexion et arrivée navire retiré de la carte.
- [ ] Upload image port/logo et téléchargement de document protégé ; accès direct `/media/documents/xxx` refusé.
- [ ] Responsive existant en 375 px, 768 px, 1280 px sans régression visuelle (comparaison aux captures de l'ancien build).
- [ ] Test d'accès via URL domaine, HTTPS valide + verrou, reset password reçu via SMTP configuré ; vérifier que `DJANGO_DEBUG=False`.
- [ ] Charge sur staging avec k6 : montée 20→50→100 utilisateurs virtuels, p95 latence, erreurs 5xx et utilisation mémoire/CPU/DB. Ajuster les seuils aux SLA réels.
- [ ] Sauvegarde PostgreSQL/media et test de restauration sur environnement secondaire avant mise en production.

**Interprétation :** les éléments non cochés restent des vérifications à faire sur ton Docker. Ne pas valider un déploiement public sur la seule base de tests SQLite statiques.
