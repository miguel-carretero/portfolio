# Portfolio Miguel Carretero

Portfolio Product Designer / Front-End.

Projet en cours de développement.

## Démo TradeMind

`src/app/trademind/page.tsx` insère `TradeMindDemo` entre les sections éditoriales de la case study. Son code se trouve dans `src/components/trademind/demo/` ; les autres composants de `src/components/trademind/` composent la case study.

- `TradeMindDemo.tsx` porte la section et l'état de session. `TradeMindPhone.tsx` rend la coque, le splash et `TradeMindDemoScreen`. `TradeMindExpandedDemo.tsx` gère la présentation agrandie.
- `TradeMindDemoApp.tsx` assemble l'en-tête, les vues, le menu et les notifications. `TradeMindDemoNavigation` et `TradeMindDemoScroll` gèrent la navigation basse et le défilement. Les vues et fiches portent des noms `TradeMind…`, avec leurs CSS Modules voisins. `TradeMindPriceChart` est le graphique partagé de la démo.
- Les fichiers `tradeMind*Data.ts` contiennent les séries et valeurs fictives. Les descriptions des positions et leurs métadonnées sont actuellement dans `TradeMindPosition.tsx`. `tradeMindScrollAnchor.ts` et `useTradeMindScreenTransition.ts` servent respectivement aux transferts de défilement et aux transitions de vues.
- Les images utilisées par la démo sont dans `public/images/trademind/demo/`. L'icône `public/images/thelab/expand.svg` est aussi utilisée par The Lab. Les boutons et le hook `useReducedMotionPreference` restent dans `src/components/ui/` et sont partagés avec le portfolio.

Les présentations intégrée, agrandie et plein écran mobile rendent des instances de l'écran sous le même `TradeMindViewContext`. La vue, les périodes, les suivis, les compteurs, le menu et les notifications sont notamment conservés dans `TradeMindDemo` jusqu'au rechargement. Le transfert entre vues intégrée et agrandie utilise une ancre de défilement ; la sélection d'un point de graphique appartient à l'instance du graphique. Les transitions utilisent des attributs DOM tels que `data-dashboard-scroll` et des captures de la vue sortante.

Dans ce dossier, les composants React utilisent le préfixe `TradeMind` et le PascalCase, les données et utilitaires `tradeMind` en camelCase, et les hooks le préfixe `use`. Les CSS Modules restent près des composants ; `TradeMindDemoApp.module.css` fournit aussi des styles réutilisés par plusieurs vues.
