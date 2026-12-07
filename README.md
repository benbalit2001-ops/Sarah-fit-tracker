# Sarah Fit Tracker

PWA de suivi nutritionnel personnel. Le journal reste dans le navigateur de Sarah. L'analyse photo utilise Gemini via un Cloudflare Worker.

## Configuration gratuite (dans les limites des offres gratuites)

1. Créer un compte Cloudflare et ouvrir **Workers & Pages**.
2. Créer un Worker nommé `sarah-fit-food-ai`.
3. Copier le contenu de `worker.js` dans l'éditeur et déployer.
4. Dans **Settings → Variables and Secrets**, ajouter un secret nommé `GEMINI_API_KEY` contenant la clé créée gratuitement dans Google AI Studio.
5. Vérifier que `ALLOWED_ORIGIN` vaut `https://benbalit2001-ops.github.io`.
6. Copier l'URL publique du Worker (ex. `https://sarah-fit-food-ai.<ton-compte>.workers.dev`).
7. Ouvrir Sarah Fit Tracker, ajouter une photo, cliquer sur **Analyser ma photo avec l'IA** et coller l'URL du Worker. L'application la mémorisera sur cet appareil.

## Clé Gemini gratuite

Créer une clé dans https://aistudio.google.com/app/apikey, puis la saisir comme secret `GEMINI_API_KEY` dans Cloudflare. Ne jamais coller la clé dans `index.html`, GitHub ou le navigateur.

Le Worker utilise le modèle `gemini-2.5-flash-lite` via l'API Gemini. L'offre gratuite comporte des quotas et limites susceptibles de changer ou d'être réduits. Vérifier les conditions et quotas actuels dans https://ai.google.dev/gemini-api/docs/pricing.

## Confidentialité et limites

- Le journal des repas reste sur l'appareil; la photo est transmise à Google Gemini pour analyse.
- Sur l'offre gratuite, Google indique que les données peuvent être utilisées pour améliorer ses produits. Ne pas envoyer de photos contenant des informations personnelles sensibles.
- Les photos ne permettent pas de peser précisément les aliments. Sarah doit vérifier les portions, surtout l'huile, les sauces, le fromage fondu et les ingrédients cachés.
- Les offres gratuites ne garantissent pas une disponibilité illimitée ni un coût futur nul si les limites changent.
