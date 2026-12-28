# Guide d'administration — elGuichet

Tout se passe sur **https://elguichet.com/admin/**, depuis un téléphone
ou un ordinateur. Il n'y a ni serveur, ni base de données, ni abonnement :
l'administration écrit directement dans le dépôt GitHub, et Vercel remet le
site en ligne tout seul.

Ce guide est aussi disponible dans l'administration elle-même, à
**/admin/guide/**.

| Écran | À quoi il sert |
| --- | --- |
| **Tableau de bord** (`/admin/`) | Vue d'ensemble : nombre de produits, masqués, sans prix, dernière modification |
| **Produits** (`/admin/produits/`) | Ajouter, modifier, masquer, supprimer |
| **Statistiques** (`/admin/stats/`) | Le trafic et les clics « Commander » |
| **Historique** (`/admin/historique/`) | Qui a changé quoi, et quand |
| **Guide** (`/admin/guide/`) | Ce document |

---

## 1. Se connecter

Ouvrez **/admin/** et appuyez sur **« Se connecter avec GitHub »**. GitHub
vous demande d'autoriser l'application, vous revenez sur le tableau de bord,
et votre nom s'affiche en haut à droite. Il n'y a rien à copier, rien à
retenir, rien à coller.

La connexion dure **8 heures**, puis elle se redemande. **« Se déconnecter »**
la termine tout de suite.

Seul le compte GitHub **mortadhaechawech** est accepté. N'importe qui d'autre
qui appuie sur le bouton reçoit « Ce compte GitHub n'est pas autorisé ».

Sans connexion, l'administration s'ouvre quand même, mais en **lecture
seule** : vous voyez le catalogue tel qu'il était à la dernière mise en ligne,
vous ne pouvez rien enregistrer, et l'**Historique** reste vide jusqu'à ce que
vous vous connectiez — il est lu dans le dépôt avec votre connexion.

### Où est le mot de passe ?

Il n'y en a pas, et c'est voulu. C'est GitHub qui vous reconnaît, avec votre
compte et votre double authentification. Le site, lui, ne garde qu'un petit
cookie chiffré que votre navigateur ne peut pas lire et qui expire tout seul.
Le secret qui le chiffre est dans les variables d'environnement Vercel, jamais
dans le code ni dans la page.

### Il n'y a plus de jeton

L'ancienne connexion par jeton personnel a été retirée une fois le bouton
confirmé en production. Il n'y a donc plus rien à créer, à copier, à coller ni
à faire expirer, et plus aucun jeton ne traîne dans la mémoire du navigateur.

En échange, l'administration n'a plus le droit de parler à un autre serveur
qu'elle-même : tout passe par elGuichet, qui ajoute votre connexion derrière.
Si le bouton ne répond plus un jour, la cause est forcément du côté des
variables Vercel ou de l'application GitHub — voir « En cas de problème ».

---

## 1 bis. L'installation (déjà faite, pour mémoire)

Ces trois choses ont été faites une fois et n'ont pas à être refaites. Elles
sont notées ici au cas où il faudrait recommencer sur un autre compte.

**a. L'application GitHub** — *Settings → Developer settings → GitHub Apps →
New GitHub App* :

| Champ | Valeur |
| --- | --- |
| GitHub App name | `elGuichet Admin` |
| Homepage URL | `https://elguichet.com` |
| Callback URL | `https://elguichet.com/api/auth/callback/` |

> **Au changement d'adresse, cette ligne est à mettre à jour sur GitHub.** La
> connexion construit son adresse de retour à partir du domaine par lequel
> vous êtes entré : depuis `elguichet.com`, elle renvoie
> `https://elguichet.com/api/auth/callback/`, et GitHub refuse toute adresse
> qui n'est pas déclarée dans l'App. Une GitHub App accepte plusieurs adresses
> de retour : ajoutez la nouvelle, et gardez l'ancienne en
> `elguichet.vercel.app` tant que vous passez encore par là.
| Webhook → Active | **décoché** |
| Repository permissions | **Contents : Read and write** (Metadata passe en Read-only tout seul) |
| Where can this App be installed | **Only on this account** |

Puis **Generate a new client secret**, et **Install App** sur le seul dépôt
`El-Guichet`.

**b. Les variables d'environnement Vercel** — *Project elguichet → Settings →
Environment Variables*, toutes en **Production + Preview + Development** :

| Nom | Valeur |
| --- | --- |
| `GITHUB_OAUTH_CLIENT_ID` | le *Client ID* de l'application GitHub |
| `GITHUB_OAUTH_CLIENT_SECRET` | le *client secret* généré juste avant |
| `ADMIN_SESSION_SECRET` | une longue chaîne aléatoire (32 caractères minimum) |
| `ADMIN_GITHUB_LOGIN` | `mortadhaechawech` |

**c. Un redéploiement**, pour que les variables soient prises en compte.

Tant qu'une variable manque, l'administration le dit clairement sur l'écran de
connexion et propose le secours par jeton.

---

## 2. Ajouter un produit

1. **/admin/produits/** → bouton **« Nouveau produit »** (en haut à droite).
2. Remplissez :
   - **Nom du produit** — le nom affiché, en texte simple.
   - **Identifiant** — rempli tout seul à partir du nom, en minuscules avec des
     tirets : `spotify-famille` donnera `/boutique/spotify-famille/`.
     **À ne plus changer une fois le produit en ligne**, sinon l'ancienne
     adresse ne marche plus.
   - **Catégorie**, **Badge** (facultatif), **Ordre d'affichage**
     (petit nombre = en premier).
   - **Image** — facultatif. **« Choisir une image »** envoie un PNG, JPEG ou
     WebP de 2 Mo maximum ; sans image, le produit garde son icône et sa
     couleur. Vous la voyez tout de suite dans l'aperçu, et en ligne après la
     reconstruction du site.
   - **Textes** — trois onglets : **FR**, **AR**, **EN**. Chacun a une
     description et un délai de livraison. **Seul le français est
     obligatoire** : si l'arabe ou l'anglais est vide, les pages /ar et /en
     affichent le texte français, et l'encadré bleu « À vérifier » vous le
     rappelle. Remplissez-les dès que possible.
   - **Formules et prix** — bouton **« Ajouter une formule »** pour chaque
     durée. Mettez `0` dans le prix tant qu'il n'est pas décidé : le site
     affichera « Prix à confirmer » au lieu d'un faux prix.
3. **« Enregistrer »**.

**L'aperçu** à côté du formulaire (au-dessus, sur téléphone) est la vraie carte
du site, mise à jour à chaque frappe. Ce que vous y voyez est exactement ce que
verra le client.

Si **« Enregistrer »** est grisé, un champ obligatoire manque : le message
rouge sous le champ concerné dit lequel.

Comptez **une à deux minutes** : GitHub reçoit la modification, Vercel
reconstruit le site, la page apparaît en ligne. Rechargez pour voir.

### Masquer au lieu de supprimer

**Masqué** le fait disparaître complètement du site (boutique, fiche, plan du
site) tout en le gardant ici. C'est ce qu'il faut utiliser pour un produit
temporairement indisponible — supprimer efface le travail.

**En stock** est différent : le produit reste visible et affiche « Rupture ».

Pour vraiment supprimer : **« Supprimer ce produit »**, tout en bas du
formulaire, ou l'icône corbeille dans la liste. Une confirmation est demandée.
Le fichier est retiré du dépôt, mais il reste dans l'**Historique** et peut
être récupéré depuis GitHub.

---

## 3. Changer un prix

1. **/admin/produits/** → tapez le nom dans la recherche → **« Modifier »**.
2. Descendez à **Formules et prix**, changez **Prix**.
3. Pour afficher une promo : mettez l'ancien prix dans **Ancien prix**.
   Le site barre l'ancien prix et calcule le pourcentage tout seul — l'aperçu
   vous le montre immédiatement. Laissez vide s'il n'y a pas de promo.
4. **« Enregistrer »**.

Le filtre **« Sans prix »** en haut de la liste ne montre que les produits
encore à `0` : c'est la liste de ce qu'il reste à faire.

Un prix à `0` n'est pas « gratuit » : c'est « pas encore publié ». Le site
n'affiche alors aucun prix et la fiche reste commandable par WhatsApp.

---

## 4. Lire les statistiques

**/admin/stats/**

Le tableau de bord s'affiche directement : le lien de partage Umami est déjà
dans la page, il n'y a rien à coller. S'il ne s'affiche pas dans le cadre,
utilisez « Ouvrir dans un nouvel onglet » juste au-dessus.

> Ce lien est en lecture seule et ne donne accès ni à GitHub ni au site, mais il
> est dans le code source : quiconque trouve `/admin/stats/` peut lire les
> chiffres de trafic. Pour le révoquer, désactivez le partage dans Umami
> (*Settings → Websites → elGuichet → Edit → Share URL*) — Umami en génère alors
> un nouveau, qu'il faudra remettre dans la page.

Ce qu'il faut regarder :

| Onglet | Ce que ça dit |
| --- | --- |
| **Visitors / Views** | Combien de personnes, combien de pages vues |
| **Pages** | Les fiches produits les plus consultées |
| **Referrers** | D'où viennent les visiteurs (Facebook, Google, direct…) |
| **Countries / Devices** | Pays et téléphone/ordinateur |
| **Events** | **Le plus important** — voir ci-dessous |

Deux événements sont enregistrés :

- **`commande-whatsapp`** — quelqu'un a cliqué sur « Commander sur WhatsApp »
  depuis une fiche produit. Les propriétés disent **quel produit**, **quelle
  formule** et **quel prix**.
- **`contact-whatsapp`** — un clic sur un bouton WhatsApp général. La propriété
  `source` dit lequel (en-tête, bouton flottant, barre mobile, pied de page,
  page contact).

### Voir le produit et la formule d'une commande

Le comptage des événements est dans **Events → Overview**, mais le détail
(produit, formule, prix) est ailleurs et ce n'est pas évident :

1. Menu de gauche : **Events** → **Properties**.
2. Dans le champ **Event**, cliquez sur *Select an event* et choisissez
   **`commande-whatsapp`**.
3. Le tableau liste alors une ligne par clic, avec les colonnes **produit**,
   **formule**, **prix**, la page d'où venait le clic et l'heure.

**Le chiffre qui compte** : pour une fiche produit, comparez ses pages vues et
ses `commande-whatsapp`. C'est votre taux de conversion. Un produit très vu
mais jamais commandé, c'est souvent un problème de prix.

Umami ne pose **aucun cookie**, donc le site n'a pas besoin de bandeau de
consentement.

---

## 5. Voir qui a changé quoi

**/admin/historique/** — il faut être connecté : la page est lue dans le dépôt
avec votre connexion.

Chaque enregistrement est listé avec l'auteur, la date, et le détail champ par
champ : `prix (DT) : 0 → 149`, `en stock : true → false`. Le lien « voir sur
GitHub » ouvre la modification complète.

Un enregistrement qui touche plus de trois produits — une reprise générale du
catalogue, par exemple — est résumé en une ligne avec un bouton
**« Voir le détail »**, pour que les modifications d'un seul produit restent
visibles sans faire défiler des centaines de lignes.

Rien ne se perd : même un produit supprimé reste dans l'historique et peut être
remis à la main depuis GitHub.

---

## En cas de problème

| Symptôme | Cause la plus probable |
| --- | --- |
| « Ce compte GitHub n'est pas autorisé » | Vous êtes connecté sur GitHub avec un autre compte que `mortadhaechawech` |
| « La connexion n'est pas encore configurée » | Une variable d'environnement manque sur Vercel (étape 1 bis b) — l'écran dit laquelle. Ajoutez-la, puis **redéployez** |
| « La connexion a expiré » / on redemande GitHub | Normal au bout de 8 heures, réappuyez sur le bouton |
| L'Historique dit « Appuyez sur Se connecter » | Normal : il est lu avec votre connexion, il n'y a rien à voir sans elle |
| Le changement n'apparaît pas après 5 min | Regardez le déploiement sur vercel.com : la reconstruction a peut-être échoué |
| « Enregistrer » est grisé | Soit un champ obligatoire manque (message rouge sous le champ), soit vous n'êtes pas connecté |
| « Enregistrer » renvoie une erreur de permission | L'application GitHub n'est pas installée sur `El-Guichet`, ou sa permission `Contents` n'est pas en *Read and write* |
| « Le produit a changé entre-temps » | Quelqu'un (ou un autre onglet) a enregistré ce produit pendant que vous le modifiiez — rechargez la page et recommencez |
| L'historique ou la liste affiche une erreur 403 | Limite GitHub atteinte — connectez-vous, la limite passe de 60 à 5000 par heure |
| Les statistiques sont vides | Le site Umami n'est pas encore créé, ou `websiteId` n'est pas renseigné dans `src/config.ts` |
