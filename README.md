# Arbres : visite commentée et reconnaissance d’essences

Application web (PWA) pour découvrir des arbres en scannant un QR code fixé sur chaque tronc.

- **Visiteur** : https://bernardhoyez.github.io/arbres/
- **Concepteur** : https://bernardhoyez.github.io/arbres/outil.html

---

## Partie 1 : utilisateur (visiteur)

### Avant la visite
1. Ouvrir l’application **une fois avec du réseau** et toucher « Parcours » pour charger la carte.
2. Au besoin, l’ajouter à l’écran d’accueil (menu du navigateur).
3. Autoriser la caméra et la position quand le navigateur le demande.

L’écran d’accueil doit indiquer « ✅ Clé publique détectée ».

### Choisir un mode (en haut)
| Mode | Fonctionnement |
|---|---|
| Découverte | Indices et « Voir la réponse » disponibles, sans points pour l’identification |
| Quiz | Points pour les observations et l’identification |

### Choisir un parcours
Toucher « 📋 Parcours ». Un menu apparaît s’il existe plusieurs parcours. La liste et la carte (IGN) montrent les stations numérotées et votre position. Les stations trouvées changent de couleur sur la carte.

### À chaque arbre
1. Toucher « 📷 Scanner » et viser le QR code (l’appareil photo du téléphone convient aussi).
2. L’application vérifie le QR puis votre proximité.
3. Répondre aux questions d’observation : boutons ou « 🎤 Répondre à la voix ».
4. Identifier l’arbre : clavier, voix ou bouton. « 💡 Indice » aide si besoin.
5. Lire ou écouter la fiche, adaptée à la saison, puis « Station suivante ».

### Points (mode Quiz)
- 1 point par observation correcte.
- Jusqu’à 3 points pour l’identification, moins 1 par indice ou erreur.

La progression reste sur le téléphone. « Effacer ma progression » (écran Parcours) la remet à zéro. Scanner un arbre déjà trouvé affiche directement sa fiche.

### En cas de problème
| Message ou symptôme | Que faire |
|---|---|
| « Approchez-vous » | Se placer au pied de l’arbre, attendre un meilleur GPS, réessayer |
| « La localisation est nécessaire » | Activer la position et l’autoriser pour le site |
| Caméra indisponible | Scanner avec l’appareil photo du téléphone |
| Voix indisponible | La reconnaissance demande souvent du réseau : utiliser les boutons |

---

## Partie 2 : concepteur

### Fichiers du dépôt
| Fichier | Rôle | Modifié par |
|---|---|---|
| `config.js` | Clé publique | généré par l’outil |
| `parcours.json` | Positions et parcours | généré par l’outil, parcours édités à la main |
| `stations.json` | Arbres, questions, fiches | à la main |
| `outil.html` | Création des clés et des QR | |
| `index.html`, `app.js`, `style.css` | Application | |
| `sw.js` | Hors-ligne et brise-cache | |
| `manifest.json`, `icon-*.png` | Installation | |

### 1. Mise en ligne
Dépôt public `arbres`, fichiers à la racine. Puis Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

### 2. Dossier de travail (Chrome)
Dans `outil.html`, toucher « 📁 Choisir Documents/Notes » et autoriser l’accès. L’outil crée :

```
Documents/Notes/arbres/
├── arbres-qr/   images GIF des QR codes
├── clefs/       arbres-cle-privee.json, config.js
└── parcours/    parcours.json
```

Les fois suivantes : « 🔓 Rouvrir mon dossier ».
Sans choix de dossier possible (iPhone, Firefox), les fichiers sont téléchargés.

### 3. Clés (une seule fois)
- « Créer une paire de clés », puis envoyer `clefs/config.js` sur GitHub.
- Une seule paire sert pour toutes les stations.
- Une clé existante se charge avec « ou charger la clé privée ».
- ⚠️ **Ne jamais envoyer la clé privée sur GitHub.** En garder une copie de secours.
- ⚠️ Une nouvelle clé rend tous les QR imprimés inutilisables.

### 4. Décrire les arbres (`stations.json`)
```json
{"id":"pommier","nom":"Pommier","latin":"Malus domestica",
 "accepte":["pommier"],"repere":"près du portail",
 "questions":[{"q":"Question ?","choix":["a","b"],"ok":"a"}],
 "indices":[{"texte":"Premier indice","photo":"feuille.jpg"}],
 "saisons":{"printemps":"…","été":"…","automne":"…","hiver":"…"},
 "fiche":"Texte de la fiche."}
```
- Chaque station est un bloc de la liste `"stations":[ … ]`, séparé par une virgule.
- `ok` reprend exactement l’un des `choix`. `photo` est facultative.
- Préférer des questions observables toute l’année.
- Saisons : printemps (mars à mai), été (juin à août), automne (septembre à novembre), hiver (décembre à février).

### 5. Créer les QR codes (au pied de chaque arbre)
1. Saisir l’identifiant, identique à `id` dans `stations.json`.
2. « 📍 Ma position », vérifier le rayon (50 m proposés ; l’application tolère en plus jusqu’à 30 m selon la précision GPS).
3. « Générer » : le GIF et `parcours.json` sont enregistrés.

Imprimer les QR (mat ou plastifié, au moins 5 cm de côté) et les fixer sans blesser l’arbre (lien souple, pas de clou).

### 6. Définir les parcours
Dans `parcours/parcours.json` :
```json
"parcours": [
  {"id":"mon_jardin","nom":"mon_jardin","stations":["pommier","poirier"]}
]
```
L’ordre de la liste donne la numérotation. Après modification, rouvrir le dossier dans l’outil.

### 7. Publier
Sur GitHub : Add file → Upload files → `parcours.json` (et `config.js`, `stations.json` si modifiés).

Après une modification de l’application, augmenter la version dans `sw.js` (`arbres-cache-v6` → `v7`), puis fermer et rouvrir l’application.

### 8. Vérifier avant la visite
- [ ] Chaque QR scanné sur place ouvre la bonne station.
- [ ] La carte affiche toutes les stations.
- [ ] La visite fonctionne en mode avion après un premier chargement.

---

## Limites
- La signature empêche de fabriquer un QR, pas de le photographier. La position GPS peut être falsifiée.
- Le site est public : réponses et positions sont lisibles dans les fichiers JSON.
- La carte hors-ligne ne couvre que les abords des stations, pour un site de petite taille.
