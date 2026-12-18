# Séances haltères

Appli personnelle : on choisit une durée, elle tire au hasard une vidéo d'entraînement aux haltères
pas encore faite dans le cycle en cours. Quand toutes les vidéos d'une durée sont faites, un nouveau cycle commence.
L'historique est partagé entre PC et téléphone (connexion Google, Firebase).

- En ligne : https://waricanderson.github.io/seances-halteres/
- Installation Android : ouvrir l'adresse dans Chrome → menu → « Ajouter à l'écran d'accueil ».

## Droits sur les vidéos

Toutes les vidéos sont © **Oliver Sjöström** (https://www.youtube.com/@OliverSjostrom), tous droits réservés.
Aucune vidéo n'est téléchargée ni hébergée ici : l'appli ne garde que les identifiants YouTube et lit les vidéos
en streaming avec le lecteur YouTube officiel intégré. Projet personnel, non affilié à Oliver Sjöström ni approuvé par lui.

## Mettre à jour le catalogue

```powershell
yt-dlp --flat-playlist --print "%(id)s`t%(duration)s`t%(view_count)s`t%(title)s" "https://www.youtube.com/@OliverSjostrom/videos" | Out-File -Encoding utf8 data/catalog.tsv
node tools/build.mjs
```

`data/full.tsv` (descriptions, dates) se régénère avec `yt-dlp --skip-download --print ...` ; YouTube limite
le débit au-delà de ~350 vidéos d'affilée, relancer plus tard au besoin. Seuls les titres mentionnant
« dumbbell »/« with weights » (ou la description/les tags) sont retenus ; la durée vient du titre (« 20 Min »).

## Fichiers

- `index.html` : généré par `tools/build.mjs` à partir de `tools/template.html` et des données ; ne pas éditer à la main.
- `firestore.rules` : chaque compte ne lit/écrit que `users/{uid}/…` ; déployer avec `npx firebase-tools deploy --only firestore:rules`.
- Projet Firebase : `seances-halteres` (connexion Google + Firestore eur3).
