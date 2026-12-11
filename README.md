# Form 19 – Assistant d'expérience de maintenance

Application web installable (PWA) : on photographie ou on importe un techlog / workorder, Claude lit le document, vous corrigez les lignes, puis vous exportez la page « Maintenance experience » (DOC/L-PEL/0200-51-2) remplie en PDF.

## Contenu
- `public/` : l'application (page, formulaire PDF d'origine, manifest, service worker, icônes)
- `api/extract.js` : fonction serveur qui appelle l'API Claude (la clé reste côté serveur)
- `vercel.json`, `package.json` : configuration

## Mise en ligne (Vercel, gratuit à petite échelle)
1. Créez une clé d'API sur https://console.anthropic.com (le crédit est facturé à l'usage).
2. Créez un compte sur https://vercel.com, puis importez ce dossier :
   - soit via un dépôt GitHub (« Add New Project »),
   - soit en ligne de commande : `npx vercel` dans ce dossier.
3. Dans Vercel, Settings → Environment Variables, ajoutez :
   - `ANTHROPIC_API_KEY` : votre clé d'API (obligatoire)
   - `APP_CODE` : un code d'accès de votre choix (fortement recommandé : sans lui, n'importe qui connaissant l'adresse peut utiliser votre crédit)
   - `CLAUDE_MODEL` (optionnel, défaut `claude-sonnet-5-5`) et `ANTHROPIC_VERSION` (optionnel)
4. Redéployez, ouvrez l'adresse fournie, puis dans l'onglet Paramètres saisissez vos informations et le même code d'accès.
5. Sur le téléphone : menu du navigateur → « Ajouter à l'écran d'accueil » (ou « Installer l'application »).

## Test en local
`npx vercel dev` dans ce dossier (nécessite Node.js), puis http://localhost:3000.

## À savoir
- Les lignes, les paramètres et le code d'accès sont enregistrés dans le navigateur de l'appareil (pas de synchronisation entre appareils).
- Les bibliothèques de lecture/écriture de PDF sont chargées depuis cdnjs : une connexion est nécessaire la première fois pour générer un PDF.
- Les images envoyées transitent par votre serveur puis par l'API Claude : vérifiez que vous avez le droit de transmettre les documents de l'opérateur.
- Pour plusieurs utilisateurs (comptes, base de données, synchronisation) ou pour les stores (Capacitor), voir les étapes suivantes proposées dans la conversation.
