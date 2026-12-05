# Compte rendu des vérifications exécutées dans l'environnement de préparation

> Ce rapport distingue les validations statiques **exécutées** des tests nécessitant votre Docker.

| Contrôle | Résultat observé ici |
|---|---|
| Compilation syntaxique de tous les fichiers Python backend (`python -m compileall`) | PASS |
| Analyse syntaxique TypeScript des fichiers `frontend/src` JavaScript/JSX | 95 fichiers analysés, 0 erreur de parsing |
| Résolution des imports relatifs JS/JSX | 95 fichiers, 0 import manquant |
| Ouverture et décodage des images fournies | 20 images du catalogue, 0 fichier corrompu |
| Contrôle d'égalité des CSS face au ZIP précédent | 14 fichiers CSS, tous identiques |
| Validation schéma `docker-compose.yml` avec YAML | PASS : YAML chargé, 5 services présents |
| Tests Django (API, rôles, création utilisateurs, seed, médias) | Écrits, **non exécutés ici** — dépendances Django/PyPI non disponibles |
| Build Vite/React | **Non exécuté ici** — `npm ci` inaccessible sans réseau / Docker |
| Build Docker, lancement PostgreSQL/Nginx/Redis | **Non exécuté ici** — Docker absent |
| Tests E2E en navigateur sur le projet | **Non exécutés ici** — pas de serveur local disponible |
| Tests de performance et vulnérabilités dynamiques | **Non exécutés ici** — staging et scanners requis |

Les commandes **`RUN_TESTS.ps1`** exécutent sur votre ordinateur les vérifications Django/API/media qui ne peuvent pas être réalisées ici, sur une base Django de test séparée. Les formulaires et images côté navigateur doivent encore être validés selon `QA_MANUAL_CHECKLIST.md`.

Sécurité : ne jamais confondre « code vérifié statiquement » et « application certifiée sécurisée ». Pour une soutenance de projet, présenter les résultats réels et les limites restantes.
