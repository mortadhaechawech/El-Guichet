# L'élément LCP, et ce qui le retarde vraiment

## L'élément trouvé

Sur l'accueil **et** sur la boutique, l'élément LCP est le **titre `<h1>`**. Du
texte, pas une image : « Payez vos abonnements en dinars sans carte
internationale » et le titre de la boutique. Lighthouse découpe l'attente ainsi
pour l'accueil : TTFB 630 ms (19 %), attente de chargement 0, chargement 0,
**attente de rendu 2 697 ms (81 %)**.

Les trois causes habituelles ont été écartées, mesures à l'appui :

- **Image** : il n'y en a pas. L'élément est du texte. Sur la fiche produit, où
  le LCP est bien une image, elle porte déjà `fetchpriority="high"` et un
  `preload`, et la boutique précharge ses quatre premières vignettes.
- **Police** : les trois fichiers de police de l'accueil sont préchargés et
  terminés à **468 ms**, avec `font-display: swap`. Almarai ne part que sur les
  pages arabes ; Barlow ne demande que les graisses 700 et 800, les deux que le
  thème utilise. L'audit `font-display` de Lighthouse est au vert.
- **Rendu bloqué** : aucune ressource bloquante. Lighthouse chiffre à 145 ms
  tout ce qui resterait à gagner de ce côté.

## Ce que le titre attend réellement : rien

Mesuré dans un vrai navigateur, en Slow 4G (1,6 Mb/s, 150 ms d'aller-retour)
avec le processeur bridé quatre fois, médiane de trois chargements :

| | FCP | LCP |
|---|---|---|
| accueil | 1 084 ms | **1 084 ms** |
| boutique | 1 132 ms | **1 132 ms** |

**Le FCP et le LCP sont le même instant.** Le titre est peint dès la première
peinture, à un peu plus d'une seconde, et rien ne le retarde : ni image, ni
police, ni script. L'objectif de 2,5 s est donc tenu dans les conditions
réelles, et il l'était déjà avant cette passe.

Les 3,7 s que rapporte Lighthouse viennent de son **bridage simulé** : il ne
charge pas la page sur un réseau lent, il modélise ce que coûteraient les 58
requêtes et les 757 Ko de la page sur un tel réseau. Ce modèle est pessimiste
pour une page qui fait beaucoup de petites requêtes — ici 43 fichiers
JavaScript. C'est un chiffre de laboratoire ; celui que Google retient pour le
classement vient des visites réelles, et ressemble à la colonne ci-dessus.

Faire baisser le chiffre de laboratoire suppose de réduire le nombre de
requêtes et le poids total, c'est-à-dire de sortir MUI du cadre commun — le
chantier écarté comme trop risqué avant l'ouverture.

## Ce qui a changé dans cette passe

Le tiroir du menu mobile et le panneau des catégories quittent le premier
chargement. Chacun est devenu un module à part, chargé par `next/dynamic` :

- `src/components/layout/HeaderMenuDrawer.tsx` emporte `Drawer`, `Modal`,
  `Backdrop` et `Portal`.
- `src/components/layout/HeaderMegaMenu.tsx` emporte `Popper` et sa
  bibliothèque de positionnement, `Grow`, `Paper` et `ClickAwayListener`.

Les boutons qui les ouvrent restent dans la barre que le serveur envoie. Les
deux panneaux sont ensuite récupérés et montés fermés pendant le premier temps
mort du fil principal, donc hors du chemin critique mais prêts avant qu'on les
demande. Ouverture mesurée, médiane de trois :

| | avant | après |
|---|---|---|
| tiroir mobile | 147 ms | 157 ms |
| panneau catégories | 189 ms | 150 ms |

Le simple chargement différé ne suffisait pas : la première ouverture payait
encore le montage du composant, un quart de seconde sur le panneau des
catégories. D'où le montage fermé au temps mort.

## Les quatre autres points

- **Polices** : déjà conforme. Les pages françaises préchargent trois fichiers,
  aucun arabe ; Barlow ne demande que 700 et 800. Une imperfection reste : les
  pages arabes préchargent aussi Barlow, qu'elles n'utilisent pas, parce que
  l'arabe et l'anglais partagent une seule mise en page. La corriger demande de
  séparer les deux, ce qui dépasse une passe courte.
- **Scripts tiers** : déjà conforme. Umami est une balise `<script defer>` dans
  le HTML statique, sans passer par `next/script`.
- **Imports MUI** : déjà conforme. Aucun import baril ni icône en bloc hors de
  l'admin, et `optimizePackageImports` couvre déjà `@mui/material`,
  `@mui/system` et `@mui/icons-material`.
- **Recherche** : laissée en place. Au-dessus de 1024 px le champ est visible
  dès le premier affichage ; le différer selon la largeur ferait diverger le
  rendu du serveur et celui du navigateur.

## Mesure Lighthouse, main contre après

Les deux versions construites et servies de la même façon, mobile, médiane de
cinq passages.

| | main | après |
|---|---|---|
| accueil — score | 78 | **81** |
| accueil — LCP | 4,00 s | **3,69 s** |
| accueil — TBT | 400 ms | **376 ms** |
| boutique — score | 82 | 82 |
| boutique — LCP | 4,02 s | **3,87 s** |

Le JavaScript total ne baisse pas : les deux morceaux sont toujours téléchargés,
mais après l'interactivité au lieu d'avant.

## Vérifié

Dix-huit captures, neuf pages en clair et en sombre : **dix-sept identiques au
pixel**, la dix-huitième ne différant que par la référence de commande, tirée au
hasard à chaque visite. Tiroir, panneau des catégories et recherche testés en
français et en arabe, direction RTL comprise. Commande WhatsApp, panier,
recherche et redirection de `/admin` vérifiés sur le build.
