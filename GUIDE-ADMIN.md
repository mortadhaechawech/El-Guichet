# Guide d'administration — elGuichet

Tout se passe sur **https://elguichet.vercel.app/admin/**, depuis un téléphone
ou un ordinateur. Il n'y a ni serveur, ni base de données, ni abonnement : le
CMS écrit directement dans le dépôt GitHub, et Vercel remet le site en ligne
tout seul.

---

## 1. Se connecter (une seule fois)

Il faut un **jeton GitHub**, qui remplace le mot de passe. On le crée une fois
et on le garde.

1. Sur GitHub, allez dans **Settings → Developer settings → Personal access
   tokens → Fine-grained tokens → Generate new token**.
2. **Token name** : `elGuichet CMS`.
3. **Expiration** : choisissez une date (90 jours, ou plus long si vous
   préférez ne pas y revenir souvent).
4. **Repository access** : cochez **Only select repositories**, puis
   choisissez `mortadhaechawech/El-Guichet`.
5. **Repository permissions** : une seule ligne à changer —
   **Contents → Read and write**.
   (`Metadata → Read-only` s'ajoute automatiquement, c'est normal.)
6. Cliquez **Generate token**, puis **copiez le jeton**. GitHub ne vous le
   montrera plus jamais.
7. Ouvrez **/admin/produits/**, cliquez sur **« Sign In Using Access Token »**,
   collez le jeton, validez.

Le jeton reste dans le stockage de votre navigateur. Il n'est écrit nulle part
dans le site. Si vous changez de téléphone, recommencez — ou gardez le jeton
dans votre gestionnaire de mots de passe.

> **Ne donnez jamais ce jeton à personne.** Il permet d'écrire dans le dépôt.
> Si vous le perdez, supprimez-le sur GitHub (bouton **Revoke**) et créez-en un
> nouveau.

---

## 2. Ajouter un produit

1. **/admin/produits/** → bouton **« Create Produit »** (en haut à droite).
2. Remplissez :
   - **Nom du produit** — le nom affiché, en texte simple.
   - **Identifiant d'URL (slug)** — en minuscules avec des tirets :
     `spotify-famille` donnera `/boutique/spotify-famille/`.
     **À ne plus changer une fois le produit en ligne**, sinon l'ancienne
     adresse ne marche plus.
   - **Catégorie**, **Ordre d'affichage** (petit nombre = en premier).
   - **Description** — les trois langues : français, arabe, anglais.
     Les trois sont obligatoires, sinon la page arabe ou anglaise aura un trou.
   - **Délai de livraison** — également dans les trois langues.
   - **Formules et prix** — bouton **« Add Formule »** pour chaque durée.
     Mettez `0` dans le prix tant qu'il n'est pas décidé : le site affichera
     « Prix à confirmer » au lieu d'un faux prix.
3. **Save**.

Comptez **une à deux minutes** : GitHub reçoit la modification, Vercel
reconstruit le site, la page apparaît en ligne. Rechargez pour voir.

### Masquer au lieu de supprimer

**Masquer ce produit** le fait disparaître complètement du site (boutique,
fiche, plan du site) tout en le gardant ici. C'est ce qu'il faut utiliser pour
un produit temporairement indisponible — supprimer efface le travail.

**En stock** est différent : le produit reste visible et affiche « Rupture ».

---

## 3. Changer un prix

1. **/admin/produits/** → tapez le nom dans la recherche → ouvrez le produit.
2. Descendez à **Formules et prix**, changez **Prix en dinars (DT)**.
3. Pour afficher une promo : mettez l'ancien prix dans **Ancien prix (DT)**.
   Le site barre l'ancien prix et calcule le pourcentage tout seul.
   Laissez vide s'il n'y a pas de promo.
4. **Save**.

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

**/admin/historique/**

Chaque enregistrement est listé avec l'auteur, la date, et le détail champ par
champ : `prix (DT) : 0 → 149`, `en stock : true → false`. Le lien « voir sur
GitHub » ouvre la modification complète.

Rien ne se perd : même un produit supprimé reste dans l'historique et peut être
remis à la main depuis GitHub.

---

## En cas de problème

| Symptôme | Cause la plus probable |
| --- | --- |
| « Bad credentials » à la connexion | Jeton expiré — recréez-en un (étape 1) |
| Le changement n'apparaît pas après 5 min | Regardez le déploiement sur vercel.com : la reconstruction a peut-être échoué |
| « Save » reste bloqué | Permission `Contents` absente du jeton, ou le dépôt n'est pas coché dans « Only select repositories » |
| L'historique affiche une erreur 403 | Limite GitHub atteinte — connectez-vous dans **Produits**, la limite passe de 60 à 5000 par heure |
| Les statistiques sont vides | Le site Umami n'est pas encore créé, ou `websiteId` n'est pas renseigné dans `src/config.ts` |
