# Portfolio — Damien Odah (`DamienOdah.github.io`)

Portfolio personnel de **Damien Côme Odayefumi Odah**, élève-ingénieur en génie mécatronique à l’**ENSA Kénitra**.

Site en ligne (GitHub Pages) : `https://damienodah.github.io/`

---

## Architecture du projet

```text
Damien.github.io/
├── index.html                 # Page d'accueil Bento (profil, projets phares, GitHub en direct, parcours, compétences, contact)
├── projets.html               # Catalogue dédié aux projets avec recherche instantanée, filtres et fiches techniques
├── 404.html                   # Page d'erreur 404 personnalisée pour GitHub Pages
├── .nojekyll                  # Accélère le déploiement statique sur GitHub Pages
├── README.md                  # Documentation du projet et guide de mise à jour
├── data/
│   └── projects.json          # Base structurée de tes projets (facile à éditer et automatiser)
└── assets/
    ├── css/
    │   └── style.css          # Design system moderne (thème sombre technique par défaut + bascule claire)
    ├── js/
    │   └── main.js            # Thème, menu mobile, recherche/filtres, modale de détails, API GitHub
    ├── images/
    │   └── profil.jpg         # Portrait
    └── docs/
        └── CV_Damien_Odah.pdf # CV téléchargeable
```

---

## Nouveautés principales

- **Architecture multi-pages** : accueil refondu dans `index.html` + nouvelle page dédiée `projets.html` avec recherche par mot-clé et modale de détails techniques.
- **Design Engineering Studio** : grille Bento moderne, police technique `Space Grotesk` + `JetBrains Mono`, thème sombre par défaut avec bascule clair/sombre mémorisée.
- **Connexion directe à GitHub** : récupération en direct de ton profil (`@DamienOdah`) et de tes dépôts publics récents via l’API GitHub (avec cache de 30 min et solution de secours hors ligne).
- **Prêt pour tes futurs projets & automatisations** : toutes les fiches projets sont centralisées dans `data/projects.json` avec des champs `todo` clairs.

---

## Ajouter facilement un futur projet

1. Crée ton dépôt public sur GitHub (`github.com/DamienOdah/...`) : il apparaîtra automatiquement dans la section **GitHub en direct**.
2. Ajoute une entrée dans `data/projects.json` (et renseigne `"repoUrl"` avec l’URL de ton dépôt).
3. Publie la mise à jour :
   ```powershell
   git add .
   git commit -m "Ajout du projet ..."
   git push origin main
   ```

---

## Tester en local

```powershell
python -m http.server 8000
```

Ouvre ensuite `http://localhost:8000` dans ton navigateur.
