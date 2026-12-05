# Tracking — vérifications et démarrage

## Correction locale
La commande `seed_tracking_demo` utilisait deux noms de champs inexistants : `type` sur Boat, et `departure_port` sur Voyage. Elle utilise désormais `vessel_type` et `origin_port`. Aucun fichier React/CSS/admin n'a été modifié.

## Différence entre démonstration et AIS en direct
- `AIS_MODE=disabled` (valeur par défaut) : affiche les positions présentes dans PostgreSQL; **aucune collecte AIS live**.
- Pour avoir des exemples statiques et vérifier la carte après `deploy.ps1` et `setup-db.ps1`, exécuter une seule fois :
  `docker compose exec backend python manage.py seed_tracking_demo`
- Puis visiter `/employee/tracking` avec un utilisateur qui possède `view_tracking`. La carte Leaflet utilise des tuiles OpenStreetMap et a besoin d'Internet. Elle s'ouvre initialement autour de Tunis; il faudra dézoomer pour afficher les navires de démonstration situés sur des trajets méditerranéens.
- L'API WebSocket interne est exposée derrière `/ws/tracking/`. Son statut **Actif** confirme une connexion, pas l'arrivée des données AIS.
- Une synchronisation manuelle se lance avec : `docker compose exec backend python manage.py sync_ais_positions`. Sans MMSI et fournisseur AIS réel configuré, aucune position externe ne sera récupérée.
- Il n'y a pas de synchronisation périodique AIS automatique dans ce ZIP; il faut configurer un fournisseur compatible et un scheduler avant usage live.

## Vérifications restant à effectuer
Le ZIP a été vérifié structurellement et sa syntaxe Python recompilée. **Pas de Docker disponible** dans l'environnement de contrôle, donc le flux complet navigateur → Nginx → Django → Redis → PostgreSQL n'a pas été exécuté. Ne pas considérer le mode AIS live comme testé.
