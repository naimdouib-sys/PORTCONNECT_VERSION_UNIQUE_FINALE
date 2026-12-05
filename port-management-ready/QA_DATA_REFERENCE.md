# Données de démonstration PMQA (fictives)

**Important :** les données listées ici sont des exemples, distincts des enregistrements réels. Le ZIP ne contient aucun mot de passe de test. Ils sont générés uniquement sur votre PC.

## Comptes de test

| Login | Prénom et nom | Rôle | Agence | Téléphone factice |
|---|---|---|---|---|
| `qa_admin` | Amira Ben Salem | Administrateur Système | PMQA - Agence Tunis | 00000001 |
| `qa_flotte` | Sami Trabelsi | Responsable Flotte | PMQA - Agence Bizerte | 00000002 |
| `qa_operations` | Nour Mansouri | Coordinateur Opérations | PMQA - Agence Sfax | 00000003 |
| `qa_tracking` | Leila Jebali | Responsable Tracking | PMQA - Agence Tunis | 00000004 |
| `qa_cargo` | Youssef Hammami | Gestionnaire Cargaisons | PMQA - Agence Sfax | 00000005 |
| `qa_clients` | Ines Gharbi | Gestionnaire Clients | PMQA - Agence Bizerte | 00000006 |
| `qa_finance` | Mahdi Kacem | Responsable Financier | PMQA - Agence Tunis | 00000007 |

Les e-mails sont sous le domaine fictif `pmqa.example.test`. Aucun message réel ne sera envoyé à ces adresses.

## Autres données PMQA créées si absentes

- **Société de démonstration :** `PMQA - Société de démonstration`. La fiche société principale, si elle existe, reste prioritaire et inchangée.
- **Agences :** PMQA - Agence Tunis, PMQA - Agence Sfax, PMQA - Agence Bizerte.
- **Propriétaires :** PMQA - Propriétaire Carthage, PMQA - Propriétaire Sahel, PMQA - Propriétaire Méditerranée.
- **Compagnies maritimes :** PMQA - Maritime Express, PMQA - Sfax Navigation, PMQA - Euro Med Lines.
- **Clients :** PMQA - Import Export Carthage, PMQA - Logistique Sfax, PMQA - Sahel Distribution, PMQA - Transport Tech, PMQA - Méditerranée Trading, PMQA - Port Solutions.
- **Navires :** PMQA DEMO Carthage, PMQA DEMO Sahel, PMQA DEMO Méditerranée.
- **Produits :** PMQA - Produits agroalimentaires, PMQA - Pièces mécaniques, PMQA - Matériaux de construction.
- **Opérations :** 3 voyages, 3 arrivées, 3 cargaisons, 3 conteneurs, 2 factures, 1 paiement effectué (données de test).
- **Infrastructure :** jusqu’à 3 quais fictifs `PMQA-`, séparés des nombres officiels de postes à quai.

## Identifiants / sécurité

Lors du premier lancement de `setup-qa.ps1`, un mot de passe aléatoire différent est généré pour chaque compte. Le CSV privé est enregistré ici :

```powershell
$env:LOCALAPPDATA\PortManagementQA
```

Pour l’ouvrir :

```powershell
explorer "$env:LOCALAPPDATA\PortManagementQA"
```

Le fichier est personnel et peut contenir les mots de passe en clair : **ne pas le partager ni le stocker sur OneDrive, GitHub, ou dans un ZIP.**

Relancer l’import n’écrase ni les comptes réels ni les permissions. Si les comptes QA existent déjà, leur mot de passe est conservé ; pour une rotation **explicite** des comptes fictifs uniquement : `./setup-qa.ps1 -ResetQaPasswords`.

## Portée de l’import

L’import utilise `get_or_create` sur les noms/références préfixés `PMQA`. Il n’efface aucune donnée métier ni aucun rôle. Il peut être réexécuté sans créer de doublons dans les tables prévues. Cependant, l’import de test peut augmenter les totaux affichés par les dashboards : **ces statistiques mélangent alors les vrais enregistrements et les exemples PMQA**. Ne pas lancer en production.
