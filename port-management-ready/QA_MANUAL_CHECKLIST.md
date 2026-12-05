# Checklist de validation navigateur (remplir PASS / FAIL, ne pas présumer)

Pour chaque formulaire: création -> affichage liste -> édition -> rafraîchissement F5 -> vérification valeur persistée -> validation invalide -> suppression si autorisée -> interdiction rôle sans permission.

| Espace | Page / formulaire à tester | Résultat à relever |
|---|---|---|
| Auth | Login admin superuser | ☐ PASS ☐ FAIL |
| Auth | Login des 7 comptes QA (1 par rôle) | ☐ PASS ☐ FAIL |
| Auth | Login mauvais mot de passe / mot de passe trop court en création | ☐ PASS ☐ FAIL |
| Auth | Profil: nom, email, téléphone PATCH + actualisation | ☐ PASS ☐ FAIL |
| Auth | Changement de mot de passe de l'Admin | ☐ PASS ☐ FAIL |
| Auth | Déconnexion + route privée après logout | ☐ PASS ☐ FAIL |
| Admin | Sidebar Admin vs Employee vs Finance | ☐ PASS ☐ FAIL |
| Admin | Utilisateur: création sans agence / modification / suppression | ☐ PASS ☐ FAIL |
| Admin | Utilisateur: agence assignée, rôle, état actif/inactif | ☐ PASS ☐ FAIL |
| Admin | Rôles standards conservés / permissions modifiables | ☐ PASS ☐ FAIL |
| Admin | Rôle personnalisé: création et attribution | ☐ PASS ☐ FAIL |
| Admin | Permissions: retirer permission -> API 403 + alert Bootstrap | ☐ PASS ☐ FAIL |
| Admin | Paramètres société: nom/adresse/contact/logo et F5 | ☐ PASS ☐ FAIL |
| Admin | Dashboard KPI: données réelles et conteneurs | ☐ PASS ☐ FAIL |
| Employee | Dashboard: KPI / graphiques / menus | ☐ PASS ☐ FAIL |
| Employee | Ports: cartes, images, pagination, filtres, détails | ☐ PASS ☐ FAIL |
| Employee | Espace Port: pagination, quais référencés vs opérationnels | ☐ PASS ☐ FAIL |
| Employee | Agences: créer/modifier/supprimer, téléphone mobile et fixe | ☐ PASS ☐ FAIL |
| Employee | Propriétaires: créer/modifier/supprimer | ☐ PASS ☐ FAIL |
| Employee | Compagnies maritimes: créer/modifier/supprimer | ☐ PASS ☐ FAIL |
| Employee | Clients: créer/modifier/supprimer, erreurs visibles | ☐ PASS ☐ FAIL |
| Employee | Navires: créer/modifier/supprimer, owner/compagnie | ☐ PASS ☐ FAIL |
| Employee | Voyages / Arrivées / Escales: tous formulaires | ☐ PASS ☐ FAIL |
| Employee | Quai / Poste / Réservation: création et conflits | ☐ PASS ☐ FAIL |
| Employee | Produits / Cargo / Conteneurs: formulaires et statut | ☐ PASS ☐ FAIL |
| Employee | Tracking WebSocket: autorisé/refusé, mode démo/live | ☐ PASS ☐ FAIL |
| Employee | Documents: upload PDF, téléchargement, refus autre agence | ☐ PASS ☐ FAIL |
| Finance | Dashboard et cartes de statistiques | ☐ PASS ☐ FAIL |
| Finance | Facture: créer brouillon/valider/export PDF | ☐ PASS ☐ FAIL |
| Finance | Paiement partiel / solde / rejet surpaiement | ☐ PASS ☐ FAIL |
| Images | Toutes les photos de ports visibles, pas de 404 | ☐ PASS ☐ FAIL |
| Images | Logo société, image fallback, upload > 5MB refusé | ☐ PASS ☐ FAIL |
| Navigation | Refresh F5 des URLs `/admin/*`, `/employee/*`, `/finance/*` | ☐ PASS ☐ FAIL |
| Sécurité | API non authentifiée (401), API sans permission (403) | ☐ PASS ☐ FAIL |
| Responsive | Test Chrome à 375px, 768px, 1440px | ☐ PASS ☐ FAIL |
| Browser | Console JS sans erreur bloquante | ☐ PASS ☐ FAIL |

**Note:** `RUN_TESTS.ps1` couvre les contrôles serveur. La validation visuelle de cette table nécessite des connexions réelles au navigateur; elle n'a pas été exécutée par le générateur du ZIP. Ne pas cocher PASS sans preuve.
