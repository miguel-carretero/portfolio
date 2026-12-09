# Habillage Noël du portfolio

Les SVG à intégrer sont dans `public/images/portfolio/christmas/`. Les aperçus et les calques de l’impact restent ici, comme références de travail.

- `mac-noel-logo-complet.svg` se superpose à `mac-logo.svg` (128 × 72 px). Position par rapport au coin haut gauche du logo : `left: -5px; top: -34px`.
- `mac-noel-monogramme.svg` se superpose à `MAC 2.svg` (118 × 38 px). Position : `left: -6px; top: -34px`.
- Les deux superpositions se rendent à 153 × 48 px aux tailles nominales. Le bonnet dépasse visuellement d’environ 31 px au-dessus des lettres. Chaque décoration doit suivre la taille, l’opacité et la position du logo correspondant.
- `neige-footer.svg` est une tuile horizontale de 1440 × 42 px. Reprendre le positionnement et l’échelle de la démo comme point de départ. Le motif reste fixe et se répète horizontalement.

`apercu-neige.html` documente la chute des flocons, les averses et l’impact. `calques-impact-vitre.svg` extrait de la démo les quatre formes à animer en SVG inline : arrivée, éclaboussure, goutte et traînée. Le GIF illustre une séquence d’averse, tandis que la démo HTML varie ses timings et sa densité à chaque lecture.

Vérifier sur le vrai site les dégagements de l’en-tête, les raccords du footer, la lisibilité et l’animation. Prévoir une activation automatique annuelle du 1er décembre au 5 janvier inclus, à l’heure de Paris.
