# SEO — comment c'est construit et ce qu'il reste à faire

Ce fichier explique comment le référencement d'elGuichet est câblé, et les
deux ou trois actions qui demandent **votre compte Google**, que je ne peux pas
faire à votre place.

---

## 1. Une seule adresse, dans un seul fichier

`src/config.ts` :

```ts
export const SITE_URL = 'https://elguichet.com';
```

Tout en découle : URL canoniques, `hreflang`, `sitemap.xml`, `robots.txt`,
images Open Graph, et chaque `url` dans les données structurées. Aucun autre
fichier n'écrit un nom de domaine en dur.

**Avant, c'était `https://elguichet.tn`, un domaine qui n'existe pas.** C'est
plus grave que ça en a l'air : une balise canonique qui pointe vers une adresse
introuvable dit à Google « la vraie page est ailleurs, à une adresse que tu ne
peux pas charger ». Résultat, rien ne s'indexe. C'était le premier problème à
régler.

### Passer à elguichet.tn plus tard

1. Dans Vercel : **Settings → Domains → Add**, saisir `elguichet.tn`, suivre les
   instructions DNS, attendre le certificat.
2. Changer la ligne `SITE_URL` ci-dessus, committer.
3. Dans Search Console, ajouter le nouveau domaine comme propriété et
   soumettre le nouveau sitemap. Gardez l'ancienne propriété quelques mois.

Vercel redirige automatiquement l'ancienne adresse vers la nouvelle, donc le
référencement acquis n'est pas perdu.

---

## 2. Ce que Google voit

| Élément | Où | Remarque |
| --- | --- | --- |
| Titres et descriptions | `src/data/seo.ts` | 111 textes écrits à la main, fr/ar/en |
| Canonique + hreflang | `src/lib/seo.ts` | une canonique par page et par langue |
| `sitemap.xml` | `src/app/(fr)/sitemap.ts` | 126 URL, chacune avec ses 3 alternates |
| `robots.txt` | `src/app/robots.ts` | généré, pour que la ligne Sitemap suive `SITE_URL` |
| Données structurées | `src/components/seo/JsonLd.tsx` | validées, 0 erreur |
| Cartes Open Graph | `public/og/`, générées par `npm run og` | une par produit et par catégorie |

### Les mots-clés

Ils viennent d'une recherche sur ce que tapent les Tunisiens et sur ce qui se
positionne déjà (digidar.tn, subscribini.tn, abonnement.tn, digitals4u,
netflixtunisie.com.tn). Trois constats :

1. **« en Tunisie » est dans tous les titres concurrents.** C'est le mot que
   les gens ajoutent, parce que le résultat générique est le site de la marque.
2. **« en dinars » est le deuxième qualificatif**, parce que la vraie question
   derrière la recherche est « est-ce que je peux seulement payer depuis ici ? ».
3. **L'arabe se tape en derja, pas en arabe standard** : on écrit خلّص bien plus
   souvent que ادفع, et le nom du produit reste en caractères latins. Les textes
   arabes suivent cet usage.

Les règles que je me suis fixées dans `src/data/seo.ts` : un titre par page,
aucun doublon, jamais de prix (il changerait et Google garderait l'ancien),
jamais de chiffre inventé, et pas de répétition de mot-clé — Google réécrit les
titres bourrés, et ça coûte plus de clics que ça n'en rapporte.

### Une page par catégorie

Avant, les catégories étaient un filtre `?c=outils-ia` sur `/boutique`. Pour
Google c'est la même URL que `/boutique`, donc il n'y avait rien à positionner
sur « abonnement IA Tunisie ». Il y a maintenant six vraies pages :

```
/boutique/categorie/outils-ia/
/boutique/categorie/design-productivite/
/boutique/categorie/musique-video/
/boutique/categorie/formation/
/boutique/categorie/services-developpeurs/
/boutique/categorie/cartes-cadeaux-gaming/
```

Chacune a son H1, son texte, sa canonique, ses liens vers les catégories
voisines et vers les guides. Les anciens liens `?c=` continuent de fonctionner.

---

## 3. Ce que vous devez faire vous-même

### Google Search Console

La propriété **« Préfixe de l'URL »** `https://elguichet.vercel.app/` est
créée et validée par la méthode **fichier HTML**.

> **Le site a changé d'adresse pour `https://elguichet.com`.** Une propriété
> Search Console vaut pour une adresse exacte, donc l'ancienne ne couvre pas
> la nouvelle. Il faut **créer une seconde propriété « Préfixe de l'URL »**
> pour `https://elguichet.com/`, la valider par la même méthode fichier HTML —
> `public/google328d8f709c4ea42b.html` est servi à l'identique sur les deux
> adresses, donc la validation passe sans rien ajouter — puis y envoyer le
> sitemap. **Gardez l'ancienne propriété**, le temps que Google bascule.

> ## ⚠️ `public/google328d8f709c4ea42b.html` ne doit JAMAIS être supprimé
>
> Ce fichier est la preuve que vous possédez le site. Google le revérifie
> périodiquement, pas seulement au moment de la validation. S'il disparaît,
> **la propriété est invalidée** et vous perdez l'accès aux données, aux
> sitemaps soumis et aux demandes d'indexation.
>
> Il ne contient rien de secret et ne pèse rien. Laissez-le où il est.

Son contenu est exactement la ligne que Google attend, sans retour à la ligne
final :

```
google-site-verification: google328d8f709c4ea42b.html
```

Il est servi en 200, en `text/html`, sans redirection, sans `X-Robots-Tag`, et
il est absent du sitemap — c'est un justificatif, pas une page du site.

#### Ce qu'il reste à faire dans Search Console

1. Cliquez sur **Valider** si ce n'est pas déjà fait.
2. Menu **Sitemaps** : saisissez `sitemap.xml`, **Envoyer**.
3. Menu **Inspection de l'URL** : collez `https://elguichet.com/`, puis
   **Demander une indexation**. Faites de même pour `/boutique/` et pour deux
   ou trois fiches produit. Inutile de le faire pour les 126 URL — le sitemap
   s'en charge, c'est juste plus lent.

#### Si vous changez encore d'adresse

Le fichier de validation est lié au domaine. Sur un nouveau domaine il faut
créer une nouvelle propriété et une nouvelle validation. Gardez l'ancienne
propriété et l'ancien fichier quelques mois, le temps que Google bascule.

#### L'autre méthode, si besoin un jour

`src/config.ts` contient aussi `VERIFICATION.google`, qui émet la balise
`<meta name="google-site-verification">` sur toutes les pages. Elle est à
`null` puisque le fichier suffit. Les deux méthodes peuvent coexister sans
conflit — en avoir deux est même une sécurité si l'une saute.

### Bing Webmaster Tools

Le plus rapide : <https://www.bing.com/webmasters>, **Importer depuis Google
Search Console**. Bing reprend la propriété et le sitemap, et aucune balise
n'est nécessaire — laissez `bing: null`.

Si vous préférez l'ajouter à la main, c'est le même principe : **Ajouter un
site** → **Balise méta HTML** → copiez la valeur de `content` dans
`VERIFICATION.bing`.

### Ce qui est déjà fait et ne demande rien

- `robots.txt` autorise tout sauf `/admin/`, `/design/` et `/api/`.
- `/admin` est en `noindex` par en-tête HTTP **et** absent du sitemap.
- Les images produit sous `/uploads/` sont crawlables : les bloquer les aurait
  sorties de Google Images.

---

## 4. Délais réalistes

Soyons clairs sur ce point, parce que c'est là qu'on se décourage :

- **Validation Search Console** : immédiate.
- **Premières pages indexées** : quelques jours à deux semaines.
- **Positions stables sur « ChatGPT Tunisie » et équivalents** : plusieurs mois.
  Les concurrents cités plus haut sont en ligne depuis longtemps et ont des
  liens entrants. Le site est techniquement propre, ce qui est la condition
  nécessaire — ce n'est pas une condition suffisante.

Ce qui fera la différence ensuite, et que le code ne peut pas faire :

1. **Mettre les prix.** Vingt fiches affichent « prix à confirmer ». Une page
   sans prix convertit mal et Google le voit dans le comportement des
   visiteurs. C'est le point numéro un.
2. **Des liens entrants** : page Facebook, Instagram, annuaires tunisiens,
   groupes d'étudiants et de développeurs. Renseignez-les dans `SOCIAL` de
   `src/config.ts` — ils alimentent le `sameAs` des données structurées.
3. **De vrais avis**, quand vous en aurez. La section existe et reste vide
   exprès : des avis inventés sont une pénalité, pas un raccourci.

---

## 5. Vérifier soi-même

```bash
npm run build && npx next start -p 4461
```

Puis :

```bash
curl -s localhost:4461/robots.txt
curl -s localhost:4461/sitemap.xml | grep -c "<loc>"
curl -s localhost:4461/boutique/netflix/ | grep -o '<link rel="canonical"[^>]*>'
```

Pour les données structurées, le testeur officiel accepte un copier-coller :
<https://validator.schema.org/> et
<https://search.google.com/test/rich-results>.
