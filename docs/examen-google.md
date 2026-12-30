# Demande d'examen Google Safe Browsing — texte à coller

elguichet.com est une boutique tunisienne qui encaisse en dinars des
abonnements et cartes cadeaux internationaux. La commande se fait par
WhatsApp. Le site n'a jamais demandé de mot de passe, de code de
vérification ni de numéro de carte, et ne le fait toujours pas.

Nous avons identifié ce qui pouvait faire lire le site comme une page
trompeuse, et nous l'avons corrigé :

1. Logos de marques retirés. Chaque fiche produit montrait, en visuel
   principal et en pleine page, le logo officiel de la marque sur sa
   couleur officielle. Les 54 images ont été redessinées : palette
   d'elGuichet, icône générique de la catégorie, nom du produit en
   toutes lettres et mot « elGuichet » sur l'image. Plus aucun logo de
   marque n'est utilisé nulle part sur le site, et le seul fichier de
   logo encore stocké dans notre dépôt a été supprimé.

2. Mention d'indépendance ajoutée sous le bloc de commande de chaque
   fiche produit et dans le pied de page, en français, en arabe et en
   anglais : « elGuichet est un service indépendant de paiement en
   dinars. Nous ne sommes ni affiliés ni partenaires des marques
   citées ; les noms et logos appartiennent à leurs propriétaires. »

3. Données demandées. Le formulaire ne demande que le nom et l'adresse
   e-mail du compte, tous deux facultatifs. À côté du champ e-mail :
   « Nous ne vous demanderons jamais votre mot de passe. » Le message
   WhatsApp pré-rempli ne contient que le produit, la formule, le prix,
   le moyen de paiement et la référence de commande.

4. Identité du vendeur. La page /contact/ indique qui opère le site
   (elGuichet, Tunis, Tunisie), l'adresse contact@elguichet.com, le
   numéro WhatsApp +216 22 205 781, le déroulé de la livraison (1 à
   24 h après validation du paiement) et la politique de remboursement.

5. Espace d'administration. /admin n'est pas indexable : balise
   noindex, règle Disallow dans robots.txt, absent du sitemap, et toute
   requête non authentifiée est redirigée vers la page de connexion.

6. Contrôle du site publié. Aucun script tiers en dehors de notre outil
   de statistiques (cloud.umami.is), aucune iframe en dehors de ce même
   tableau de bord dans l'espace d'administration protégé, aucune
   redirection vers un autre domaine, aucun lien de téléchargement de
   fichier exécutable.
