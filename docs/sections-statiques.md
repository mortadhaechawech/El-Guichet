# Sections statiques : ce qui a été fait, mesuré, et ce qui reste

## Ce qui a changé

Les sections de l'accueil et les cartes qu'elles affichent étaient des
composants client MUI. Elles sont maintenant rendues sur le serveur, en HTML
et CSS, sans JavaScript :

Section, SectionHeading, Badges, ProductArt, ProductCard, GuideCard, Hero,
HowItWorksSteps, CategoryGrid, PaymentMethods, TrustSection, GuidesPreview,
FeaturedProducts, FaqPreview, ReviewsSection.

Trois fichiers nouveaux les portent :

- `src/i18n/t.ts` — la traduction côté serveur. `LocaleProvider` lui délègue
  son `t`, donc le texte ne peut pas différer entre serveur et client.
- `src/styles/ds.css` — ce que le thème donnait aux sections : conteneur,
  section, grilles, échelle typographique, bouton, puce, carte, ombres, et la
  révélation au défilement, en CSS pur.
- `src/components/ui/Icon.tsx` — la table des icônes, séparée de `Iconify`,
  pour qu'une icône ne tire plus MUI.

## Le rendu, vérifié

Neuf pages, en clair et en sombre, capturées en 390 × 844 avec les animations
coupées, comparées pixel à pixel à la production.

| page | résultat |
|---|---|
| boutique, conditions, faq, fonctionnement, paiement, panier | identiques au pixel |
| accueil | même hauteur exactement (11 611 px) ; 0,14 % de pixels différents |
| fiche produit | 0,08 % — uniquement la référence de commande, tirée au hasard à chaque visite |
| accueil en arabe | +11 px sur 11 015 |

Trois écarts restent, et ils sont voulus :

1. **La réponse de FAQ en mode sombre.** L'ancienne version affichait
   `#637381`, la couleur du mode clair, qui ne bascule jamais : MUI la lisait
   à la création du thème, hors variables CSS. Sur fond sombre, c'était un
   contraste de 3,4:1, sous le seuil AA pour du texte courant. La nouvelle
   suit la palette sombre, à 6,4:1. Je n'ai pas reproduit le défaut.

2. **Le sur-titre du Hero**, décalé d'un pixel. Il était enveloppé dans un bloc
   d'animation qui lui donnait une boîte de 24 px au lieu de ses 18 ; la boîte
   est reprise, le centrage du texte dedans diffère d'un pixel.

3. **La grille produits en arabe.** L'ancienne grille débordait son conteneur :
   deux colonnes de 172,4 px plus 20 px d'écart dans 358 px disponibles, soit
   7 px de trop. La nouvelle fait 169 px et tient. Conséquence visible : le
   titre « Spotify Premium Individual » passe sur trois lignes au lieu de deux,
   et cette rangée gagne 21 px. En français rien ne bouge.

## La mesure

Les deux versions construites et servies exactement de la même façon
(`npm run cf:build`, puis `wrangler dev`), Lighthouse mobile, médiane de
cinq passages, machine au repos.

| | main | après |
|---|---|---|
| accueil — LCP | 3,65 s | **3,24 s** |
| accueil — JS | 564 Ko | **532 Ko** |
| boutique — TBT | 573 ms | **394 ms** |
| boutique — score | 73 | **78** |
| fiche — JS | 570 Ko | **548 Ko** |

## Ce qui n'est pas atteint, et pourquoi

Les objectifs demandés étaient : JS de l'accueil sous 150 Ko, TBT sous 200 ms,
LCP sous 2,5 s, score mobile au moins 90. Ils ne sont pas atteints, et ce
chantier-ci ne pouvait pas les atteindre.

L'accueil charge 40 fichiers JavaScript. Les cinq plus gros — 93, 68, 67, 46 et
36 Ko — sont React, MUI et Emotion. Ils ne viennent pas des sections mais du
cadre commun à toutes les pages : `Header`, `Footer`, `ThemeRegistry`,
`CartProvider`, et les boutons de langue, de thème, de panier et de recherche.
Ces fichiers sont chargés même sur une page où plus aucune section n'utilise
MUI. Convertir les sections a donc retiré 32 Ko — le code propre aux sections —
et allégé l'hydratation, ce que montre le TBT de la boutique. Le reste tient au
cadre.

Descendre sous 150 Ko suppose de sortir MUI et Emotion du cadre lui-même :
réécrire l'en-tête, le fournisseur de thème et le panier en CSS et React nus.
C'est un chantier d'une autre taille, et il touche les parties interactives du
site, celles qu'on a intérêt à ne pas casser. Il n'a pas été entamé.

## Vérifié avant la mise en ligne

- `npx tsc --noEmit` : propre.
- `npm test` : 54 produits publiés, 4 masqués, absents du build.
- Commande WhatsApp : le lien porte le bon produit, et aucun mot de passe.
- Panier : l'article ajouté s'y retrouve.
- Recherche : 27 résultats pour « spotify ».
- `/admin/produits/` : renvoie vers la page de connexion.
