# Notes pour Claude Code

<!-- deploiement:auto -->
## Déploiement — à lire avant de mettre en ligne (mis à jour le 01/12/2026)

- **Hébergeur : Cloudflare Workers** (assets statiques), worker `maison-eclat`, compte Cloudflare NeuraWeb.
- URL : https://maison-eclat.san3neb.workers.dev
- **Déployer depuis la CLI** : `npm run build && npx wrangler deploy` (config `wrangler.jsonc`, dossier publié `dist/`).
- Un worker (`worker/index.js`) sert aussi `/admin` et `/sejour` : `npm run build` produit les 3 bundles (site, admin, séjour).
- Le dépôt GitHub `KushiTdm/hotels-maison-eclat` sert d'**historique seulement** : un `git push` ne déploie rien (aucun build Cloudflare relié au dépôt).
- Sécurité des dépendances : `CHECK_ONLY=1 ONLY='<dossier>' ./fix-vulnerabilites.sh` depuis `Projets Dev/` (seuils dans `scripts/security-floors.cjs`, failles de la veille Supabase).
