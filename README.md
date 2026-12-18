# Séances haltères

Appli personnelle : on choisit une durée, elle tire au hasard une vidéo d'entraînement aux haltères
pas encore faite dans le cycle en cours. Quand toutes les vidéos d'une durée sont faites, un nouveau cycle commence.
L'historique est partagé entre PC et téléphone (connexion Google, Firebase).

- En ligne : https://waricanderson.github.io/seances-halteres/
- Onglet **Statistiques** : séances, temps total, série de semaines, répartition par durée et par zone, historique daté (suppression possible).
- Installation Android : ouvrir l'adresse dans Chrome → menu → « Ajouter à l'écran d'accueil ».

## Droits sur les vidéos

Toutes les vidéos sont © **Oliver Sjöström** (https://www.youtube.com/@OliverSjostrom), tous droits réservés.
Aucune vidéo n'est téléchargée ni hébergée ici : l'appli ne garde que les identifiants YouTube et lit les vidéos
en streaming avec le lecteur YouTube officiel intégré. Projet personnel, non affilié à Oliver Sjöström ni approuvé par lui.

## Mettre à jour le catalogue

Une seule commande, depuis le dossier du projet :

```powershell
.\tools\update.ps1
```

Elle relit la liste des vidéos de la chaîne avec yt-dlp (sans rien télécharger), récupère la date et la description
des nouvelles vidéos (40 au plus par passage, pour ne pas être bloqué par YouTube), régénère `index.html`, puis
publie sur GitHub Pages s'il y a du nouveau. Une tâche planifiée Windows « Séances haltères – catalogue » la lance chaque dimanche à 10 h (journal : `data/update.log`). `-NoPush` prépare les changements sans publier.
Les vidéos retenues sont celles dont le titre, la description ou les tags parlent d'haltères (« dumbbell », « with weights ») ;
la durée vient du titre (« 20 Min »). La progression (Firebase) n'est jamais touchée : les nouvelles vidéos s'ajoutent
simplement au tirage de leur durée.

## Fichiers

- `index.html` : généré par `tools/build.mjs` à partir de `tools/template.html` et des données ; ne pas éditer à la main.
- `firestore.rules` : chaque compte ne lit/écrit que `users/{uid}/…` ; déployer avec `npx firebase-tools deploy --only firestore:rules`.
- Projet Firebase : `seances-halteres` (connexion Google + Firestore eur3).
