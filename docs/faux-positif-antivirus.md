# Quand un antivirus bloque elguichet.com à tort

Le 28 décembre 2026, RAV Network Protection (éditeur : ReasonLabs) a affiché
« Site web bloqué — domaine malveillant » sur `elguichet.com`. C'est un faux
positif. Ce document explique quoi faire, dans l'ordre.

## 1. Vous débloquer tout de suite

La fenêtre de RAV, en bas à droite, propose **« Autoriser le domaine »**.
Un clic suffit, sur votre machine. La page de blocage elle-même propose
« Ajoutez ce site à la liste des règles de l'application RAV Network
Protection ». Ne désactivez pas la protection web entière : il n'y a aucune
raison de vous exposer ailleurs pour un faux positif ici.

Cela ne règle que votre poste. Vos clients équipés du même antivirus voient
toujours le blocage, d'où l'étape suivante.

## 2. Mesurer l'étendue réelle du problème

Avant de vous alarmer, vérifiez si d'autres moteurs classent le domaine de la
même façon. Sur la capture du 28 décembre, **Chrome a chargé la page** : c'est
RAV qui a injecté son écran par-dessus. Autrement dit Google Safe Browsing,
qui protège Chrome, Firefox et Safari, ne bloquait pas le site.

Deux vérifications gratuites, à faire depuis un navigateur :

- <https://transparencyreport.google.com/safe-browsing/search?url=elguichet.com>
- <https://www.virustotal.com/gui/domain/elguichet.com>

Sur VirusTotal, lisez le nombre de moteurs qui signalent le domaine. Un seul
éditeur sur plus de quatre-vingts, c'est un faux positif isolé : agaçant, pas
grave. Cinq ou plus, c'est un problème de réputation qui mérite plus d'efforts.

## 3. Demander la correction à ReasonLabs

ReasonLabs ne publie **aucun formulaire de contestation** : rien sur
`reasonlabs.com` ni sur sa page d'aide. Il reste l'e-mail. Deux adresses
figurent sur leur site : `helpcenter@reasonlabs.com` (page Aide, « Email Us »)
et `support@reasonlabs.com` (pied de page). Écrivez aux deux. Leur support
répond du lundi au vendredi, 9 h – 17 h heure de l'Est.

Écrivez en anglais. Le message ci-dessous est prêt : remplacez seulement ce
qui est entre crochets.

---

> **Subject:** False positive — elguichet.com wrongly blocked as a malicious domain
>
> Hello,
>
> RAV Network Protection is blocking `https://elguichet.com/` with the message
> "Site web bloqué — domaine malveillant". I am the owner of this domain and
> this is a false positive. I would like to request a review and
> reclassification.
>
> **What the site is.** elGuichet is a small Tunisian retailer. Customers pay
> in Tunisian dinars for international subscriptions and gift cards, and every
> order is handled manually over WhatsApp.
>
> **Why it is not a threat:**
>
> - The site takes **no payment online**. There is no payment form, no card
>   field and no checkout. Orders open a pre-filled WhatsApp message.
> - It **never asks for a password**. Every product page carries a visible
>   notice to that effect, in French, Arabic and English.
> - It hosts **no downloads and no executables** of any kind.
> - It serves **one third-party script only**: the privacy-friendly analytics
>   tracker from `cloud.umami.is`. No advertising, no tracking network.
> - It enforces a strict Content-Security-Policy, `X-Frame-Options: DENY`,
>   `X-Content-Type-Options: nosniff`, HSTS and a valid TLS certificate.
>   Headers can be checked at <https://securityheaders.com/?q=elguichet.com>.
> - Contact details, terms, privacy policy and refund policy are published at
>   `https://elguichet.com/contact/`, `/conditions/`, `/confidentialite/` and
>   `/remboursement/`. A security.txt file is served at
>   `https://elguichet.com/.well-known/security.txt`.
> - Google Safe Browsing does not flag the domain: Chrome loads the site
>   normally, and your product injects the block page over it.
>
> I suspect the classification comes from the domain being recently
> registered, combined with pages that mention well-known brand names
> alongside prices. The site resells nothing illegitimately and impersonates
> no brand: a notice states that all trademarks belong to their respective
> owners.
>
> Could you review the classification and remove the domain from your
> blocklist? I am happy to provide any further information.
>
> Kind regards,
> [votre nom]
> Owner, elguichet.com
> [une adresse e-mail où ils peuvent vous répondre]

---

## 4. Ce qui réduit le risque sur la durée

Un domaine jeune qui affiche des marques connues à côté de prix ressemble, pour
une heuristique grossière, à une page d'hameçonnage. Rien ne garantit l'absence
de nouveaux faux positifs. Ce qui aide, par ordre d'effet :

1. **L'âge du domaine.** C'est le facteur dominant et le seul qui joue tout
   seul, avec le temps.
2. **Du trafic normal et des liens entrants.** Une page Facebook active, un
   référencement qui monte, des visiteurs réguliers.
3. **Une identité publiée et complète.** Déjà en place : pages légales,
   contact, données structurées `Organization`, `security.txt`.
4. **Aucun contenu qui ressemble à de l'hameçonnage.** Déjà respecté : aucun
   champ de mot de passe, aucune carte bancaire, aucun téléchargement.

Si un autre éditeur bloque le site un jour, la démarche est la même :
retrouver son adresse de support, envoyer le message ci-dessus adapté, et
vérifier sur VirusTotal que le blocage reste isolé.
