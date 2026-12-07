# Sarah Fit Tracker

PWA de suivi nutritionnel personnel. Le journal et les photos restent stockés dans le navigateur de Sarah. L'analyse photo est traitée par un Cloudflare Worker qui appelle l'API OpenAI; les photos sont transmises au service d'analyse et ne sont pas enregistrées par ce Worker.

## Activer l'analyse photo IA

1. Créer un compte Cloudflare et ouvrir **Workers & Pages**.
2. Créer un Worker nommé `sarah-fit-food-ai`.
3. Copier le contenu de `worker.js` dans l'éditeur du Worker et déployer.
4. Dans **Settings → Variables and Secrets**, ajouter un secret nommé `OPENAI_API_KEY` contenant la clé API OpenAI. Ne jamais mettre cette clé dans `index.html`, GitHub ou le navigateur.
5. Vérifier que la variable `ALLOWED_ORIGIN` vaut `https://benbalit2001-ops.github.io`.
6. Copier l'URL publique du Worker (ex. `https://sarah-fit-food-ai.<ton-compte>.workers.dev`).
7. Ouvrir Sarah Fit Tracker, choisir une photo, cliquer sur **Analyser ma photo avec l'IA** et coller l'URL du Worker. L'application la mémorisera sur cet appareil.

Le Worker expose `POST /` et accepte `{"image":"data:image/jpeg;base64,..."}`. Il renvoie les aliments, le grammage estimé et les macros par 100 g.

## Important
- L'API OpenAI nécessite une clé API et une facturation API configurée séparément de l'abonnement ChatGPT.
- Une photo ne permet pas de peser précisément les aliments. Sarah doit vérifier les portions, surtout l'huile, les sauces, le fromage fondu et les ingrédients cachés.
- Les estimations sont indicatives et ne remplacent pas une pesée ou l'étiquette nutritionnelle.
