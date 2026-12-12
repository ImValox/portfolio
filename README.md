# Portfolio — Benjamin Brossier

Site personnel : HTML, CSS et JavaScript sans étape de build.
GSAP (ScrollTrigger, SplitText, Flip…), Lenis, Three.js (avatar 3D) et Matter.js.

## Lancer en local

Les modules JavaScript ont besoin d'un serveur (ouvrir `index.html` directement ne marche pas) :

```bash
python3 -m http.server 5178
```

puis ouvrir http://localhost:5178

En ligne : https://me.valox.dev (GitHub Pages, branche `main`)

## Où modifier quoi

- `projects.js` : les projets (cartes et fiches détaillées)
- `i18n.js` : la version anglaise
- `models/benjamin.glb` : l'avatar 3D (généré par `avatar/make_avatar.py` dans Blender)
- `cv/benjamin-brossier-cv.pdf` : le CV (les boutons s'affichent dès que le fichier existe)
