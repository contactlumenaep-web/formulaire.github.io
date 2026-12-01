# LUMENA – Parcours d’inscription aux packs

Site statique hébergé sur **GitHub Pages**. Tous les fichiers sont à la **racine** du dépôt (aucun sous-dossier) : aucun fichier ne peut en écraser un autre.

## Les fichiers (à mettre tous à la racine du dépôt)

| Fichier | Rôle |
|---|---|
| `index.html` | Page d’accueil : **simulation de vente** (choix du pack → paiement simulé → lien de la fiche) |
| `style.css`, `script.js` | Design et fonctionnement de la page d’accueil |
| `pack-72h.html` | Fiche d’inscription **Pack 72 h** |
| `pack-mensuel.html` | Fiche d’inscription **Pack Mensuel** |
| `pack-complet.html` | Fiche d’inscription **Pack Complet** |
| `Code.gs` | Script Google qui reçoit les fiches (reçu par e-mail + PDF joint + Drive). **À coller dans Google Apps Script, il ne sert à rien sur GitHub.** |
| `.nojekyll` | Demande à GitHub Pages de servir les fichiers tels quels |

## Adresses une fois en ligne

Remplace `TON-DEPOT` par le nom de ton dépôt :

- Simulation : `https://contactlumenaep-web.github.io/TON-DEPOT/`
- Pack 72 h : `https://contactlumenaep-web.github.io/TON-DEPOT/pack-72h.html`
- Pack Mensuel : `https://contactlumenaep-web.github.io/TON-DEPOT/pack-mensuel.html`
- Pack Complet : `https://contactlumenaep-web.github.io/TON-DEPOT/pack-complet.html`

## Mise en ligne

1. Dans le dépôt, supprime les anciens fichiers.
2. « Add file » → « Upload files » : glisse **tous** les fichiers de ce dossier, puis « Commit changes ».
3. Settings → Pages → *Deploy from a branch* → `main` → `/ (root)` → Save.
4. Attends 2 minutes, ouvre l’adresse du dépôt, Ctrl+F5 : tu dois voir trois cartes de packs.

## Brancher l’envoi automatique par e-mail

1. Suis les étapes écrites en haut de `Code.gs` (déploiement en « Application Web », accès « Tout le monde »).
2. Copie l’URL qui se termine par `/exec`, ouvre-la dans un navigateur : « OK » doit s’afficher.
3. Dans **chacun des 3 fichiers** `pack-72h.html`, `pack-mensuel.html`, `pack-complet.html`, remplace
   `endpoint: 'COLLE_ICI_LURL_DU_SCRIPT_GOOGLE'` par cette URL (garde les guillemets).
4. Renvoie les 3 fichiers modifiés sur GitHub, puis fais un vrai test avec un faux nom : le reçu arrive sur contact.lumenaep@gmail.com (vérifie aussi les spams).

## Important

- Ne publie pas les PDF des packs dans ce dépôt public : ils sont vendus.
- Le dépôt ne contient aucune clé secrète.
