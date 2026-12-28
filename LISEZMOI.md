# Arbres
1. Déposer tous les fichiers dans un dépôt `arbres`, activer GitHub Pages.
2. Ouvrir `.../arbres/outil.html`, créer les clés. **Ne jamais publier la clé privée.**
3. Coller la ligne affichée dans `config.js` (à la place de l'existante).
4. Sur le terrain : générer un QR par arbre (identifiant s1, s2, s3), l'imprimer.
5. Adapter `stations.json` (textes, repères, `"photo":"feuille.jpg"` dans un indice).
6. À chaque modification : incrémenter `CACHE_NAME` dans `sw.js`.

Avant la visite : ouvrir l'application une fois avec du réseau.

## Limites
- La signature empêche de fabriquer un QR, pas de le photographier ; le contrôle GPS limite la réutilisation mais peut être falsifié.
- Les réponses sont lisibles dans `stations.json` (site statique).
- La reconnaissance vocale nécessite souvent le réseau.
