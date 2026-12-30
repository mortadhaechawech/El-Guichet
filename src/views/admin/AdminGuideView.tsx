'use client';

import NextLink from 'next/link';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Link from '@mui/material/Link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { Iconify } from '@/components/ui/Iconify';
import { REPO } from '@/lib/github';

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <Stack direction="row" spacing={2}>
      <Box
        aria-hidden
        sx={{
          flexShrink: 0,
          width: 30,
          height: 30,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          fontWeight: 700,
          fontSize: 14,
          color: 'var(--eg-accent)',
          bgcolor: (th) => `rgba(${th.palette.primary.mainChannel} / 0.12)`,
        }}
      >
        {n}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="subtitle2" sx={{ mb: 0.25 }}>
          {title}
        </Typography>
        <Typography variant="body2" component="div" sx={{ color: 'text.secondary' }}>
          {children}
        </Typography>
      </Box>
    </Stack>
  );
}

function Chapter({ icon, title, lead, children }: { icon: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <Card sx={{ p: { xs: 2.5, sm: 3 } }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: lead ? 0.5 : 2 }}>
        <Box
          aria-hidden
          sx={{
            width: 38,
            height: 38,
            borderRadius: 1.5,
            display: 'grid',
            placeItems: 'center',
            color: 'var(--eg-accent)',
            bgcolor: (th) => `rgba(${th.palette.primary.mainChannel} / 0.12)`,
          }}
        >
          <Iconify icon={icon} size={20} />
        </Box>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
      </Stack>
      {lead ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
          {lead}
        </Typography>
      ) : null}
      {children}
    </Card>
  );
}

/** Le seul compte GitHub accepté, pour l'afficher dans le guide. Côté serveur
 * c'est ADMIN_GITHUB_LOGIN qui fait foi : ceci n'est qu'un texte. */
const ALLOWED_LOGIN = 'mortadhaechawech';

const TROUBLES: [string, string][] = [
  [
    'Le bouton « Enregistrer » est grisé',
    'Vous n’êtes pas connecté, ou un champ est en rouge. Les erreurs sont listées sous le bouton.',
  ],
  [
    '« Ce compte GitHub n’est pas autorisé »',
    'Vous êtes connecté sur GitHub avec un autre compte. Déconnectez-vous de GitHub, reconnectez-vous avec le bon, puis réessayez.',
  ],
  [
    '« La connexion n’est pas encore configurée »',
    'Une variable d’environnement manque sur Vercel. L’écran de connexion dit laquelle : ajoutez-la dans Settings → Environment Variables, puis redéployez.',
  ],
  [
    '« Ce compte n’a pas le droit d’écrire »',
    'L’application GitHub n’est pas installée sur le dépôt, ou sa permission Contents n’est pas en Read and write.',
  ],
  [
    '« Limite de requêtes GitHub atteinte »',
    'Vous lisez sans être connecté (60 requêtes par heure). Connectez-vous : la limite passe à 5 000.',
  ],
  [
    'Le site n’a pas changé',
    'Comptez une à deux minutes après l’enregistrement, le temps que Vercel remette le site en ligne. Vérifiez dans Historique que votre modification est bien là.',
  ],
  [
    '« Conflit : le fichier a changé »',
    'Le produit a été modifié ailleurs entre-temps. Revenez à la liste, rechargez, et refaites la modification.',
  ],
];

export function AdminGuideView() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Mode d'emploi"
        title="Guide"
        description="Tout ce qu'il faut savoir pour gérer la boutique depuis votre téléphone ou votre ordinateur."
      />

      <Stack spacing={2.5}>
        <Chapter
          icon="lock"
          title="Se connecter"
          lead="La lecture ne demande rien. Pour enregistrer, un seul appui sur « Se connecter avec GitHub » : rien à copier, rien à retenir."
        >
          <Stack spacing={2}>
            <Step n={1} title="Appuyer sur le bouton">
              Sur le{' '}
              <Link component={NextLink} href="/admin/">
                Tableau de bord
              </Link>
              , appuyez sur <strong>Se connecter avec GitHub</strong>. GitHub vous demande d&apos;autoriser
              l&apos;application, puis vous ramène ici.
            </Step>
            <Step n={2} title="Vérifier votre nom">
              Votre nom GitHub s&apos;affiche en haut à droite. La connexion dure <strong>8 heures</strong>, puis
              elle se redemande. <strong>Se déconnecter</strong> la termine tout de suite.
            </Step>
            <Step n={3} title="Un seul compte autorisé">
              Seul le compte <code>{ALLOWED_LOGIN}</code> peut enregistrer. N&apos;importe quel autre compte reçoit
              « Ce compte GitHub n&apos;est pas autorisé », même s&apos;il appuie sur le bouton.
            </Step>
          </Stack>
          <Alert severity="info" icon={<Iconify icon="info" size={20} />} sx={{ mt: 2.5 }}>
            Il n&apos;y a pas de mot de passe à retenir : c&apos;est GitHub qui vous reconnaît. Le site ne garde
            qu&apos;un cookie chiffré, illisible par la page, qui expire tout seul. Sur un appareil partagé,
            déconnectez-vous en partant.
          </Alert>
          <Alert severity="warning" icon={<Iconify icon="shield" size={20} />} sx={{ mt: 1.5 }}>
            <strong>Il n&apos;y a plus de jeton à manipuler.</strong> L&apos;ancienne connexion par jeton personnel a
            été retirée, et avec elle le droit pour l&apos;administration de parler à un autre serveur que{' '}
            <code>{REPO}</code> via ce site. Si le bouton ne répond plus, la cause est du côté des variables Vercel ou
            de l&apos;application GitHub — voir « En cas de problème » plus bas.
          </Alert>
        </Chapter>

        <Chapter icon="plus" title="Ajouter un produit">
          <Stack spacing={2}>
            <Step n={1} title="Ouvrir le formulaire">
              <Link component={NextLink} href="/admin/produits/">
                Produits
              </Link>{' '}
              → <strong>Ajouter un produit</strong>.
            </Step>
            <Step n={2} title="Remplir l'essentiel">
              Nom, catégorie, description française, délai de livraison, et au moins une formule avec son prix.
              L&apos;identifiant d&apos;URL se remplit tout seul à partir du nom.
            </Step>
            <Step n={3} title="Regarder l'aperçu">
              La carte affichée à droite (en dessous sur téléphone) est exactement celle qui apparaîtra dans la
              boutique.
            </Step>
            <Step n={4} title="Enregistrer">
              Le produit est créé sur GitHub et le site se remet en ligne seul. Comptez une à deux minutes.
            </Step>
          </Stack>
          <Alert severity="warning" icon={<Iconify icon="warning" size={20} />} sx={{ mt: 2.5 }}>
            Rappel des règles de la boutique : uniquement des abonnements personnels activés sur le compte du client, et
            des cartes cadeaux officielles. Jamais de comptes partagés, de flux de chaînes de télévision ni de clés de licence. N&apos;utilisez
            que des images dont vous avez le droit.
          </Alert>
        </Chapter>

        <Chapter icon="cash" title="Changer un prix">
          <Stack spacing={2}>
            <Step n={1} title="Trouver le produit">
              Dans <strong>Produits</strong>, tapez son nom dans la recherche, puis <strong>Modifier</strong>.
            </Step>
            <Step n={2} title="Modifier la formule">
              Section <strong>Formules et prix</strong>. Changez le prix. Pour afficher une promotion, mettez
              l&apos;ancien prix dans « Ancien prix » : il sera barré et le pourcentage calculé tout seul.
            </Step>
            <Step n={3} title="Enregistrer">
              Un prix à <code>0</code> ne veut pas dire « gratuit » : tant qu&apos;aucune formule n&apos;a de prix, le
              produit est retiré de la boutique et sa fiche passe en noindex. Il revient tout seul dès qu&apos;un prix
              est saisi.
            </Step>
          </Stack>
        </Chapter>

        <Chapter
          icon="eye"
          title="Masquer plutôt que supprimer"
          lead="Masquer retire le produit du site mais garde la fiche ici, prête à revenir. Supprimer efface le fichier."
        >
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Pour une rupture temporaire, utilisez plutôt le choix <strong>Disponibilité</strong> : « Rupture de stock »
            garde la fiche en ligne avec un badge rouge et remplace le bouton de commande par « Me prévenir », et « Sur
            demande » laisse la commande possible. Même supprimé, un produit reste dans l&apos;historique GitHub et peut
            être retrouvé.
          </Typography>
        </Chapter>

        <Chapter
          icon="refresh"
          title="Annoncer une garantie"
          lead="Le champ Garantie de chaque fiche est vide au départ, et une fiche sans garantie n'annonce rien."
        >
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Entrez un nombre et choisissez l&apos;unité : la durée s&apos;écrit toute seule en français, en arabe et en
            anglais, et part aussi dans les données que lit Google. Ne l&apos;annoncez que si vous pouvez la tenir :
            pendant cette durée vous vous engagez à remettre le service en état ou à le remplacer, à vos frais. La page
            <strong> Politique de remplacement</strong> demande au client de signaler le problème dans les 7 jours
            suivant l&apos;activation : ces deux durées ne disent pas la même chose, l&apos;une est le délai pour
            signaler, l&apos;autre la période couverte. Si vous annoncez une garantie longue, relisez cette page.
          </Typography>
        </Chapter>

        <Chapter
          icon="wallet"
          title="Changer les moyens de paiement"
          lead="Dans Paiements, chaque méthode a un interrupteur. Masquée, elle disparaît de tout le site."
        >
          <Stack spacing={2}>
            <Step n={1} title="Activer ou masquer">
              L&apos;interrupteur suffit. En masquant Flouci, par exemple, son nom disparaît de la page des moyens de
              paiement, de l&apos;accueil, du formulaire de commande, du message WhatsApp, des guides et même des
              titres Google. Rien n&apos;est supprimé : réactivez-la et tout revient.
            </Step>
            <Step n={2} title="Remplir les coordonnées">
              Le crayon ouvre les textes. <strong>Coordonnées</strong> est le champ qui porte votre numéro D17, votre
              RIB ou le nom du bénéficiaire Wafacash. Il s&apos;affiche tel quel au client, donc n&apos;y mettez rien
              que vous ne voulez pas rendre public.
            </Step>
            <Step n={3} title="Choisir l'ordre">
              Les flèches montent et descendent une méthode. La première de la liste est celle que le client voit en
              premier, et celle qui est pré-sélectionnée dans le formulaire.
            </Step>
            <Step n={4} title="Enregistrer">
              Le site se met à jour en une minute ou deux. Une méthode au moins doit rester active : le bouton de la
              dernière est bloqué exprès, parce qu&apos;une boutique sans aucun moyen de paiement prend des commandes
              que personne ne peut régler.
            </Step>
          </Stack>
        </Chapter>

        <Chapter icon="chart" title="Lire les statistiques">
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            <Link component={NextLink} href="/admin/stats/">
              Statistiques
            </Link>{' '}
            affiche le tableau de bord Umami directement. L&apos;onglet qui compte est <strong>Events</strong> : chaque
            clic sur « Commander sur WhatsApp » y est enregistré avec le produit, la formule et le prix.
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Comparez les pages vues d&apos;une fiche et ses <code>commande-whatsapp</code> : c&apos;est votre taux de
            conversion. La mesure est sans cookie, donc le site n&apos;a pas besoin de bandeau de consentement.
          </Typography>
        </Chapter>

        <Chapter icon="history" title="Voir qui a changé quoi">
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            <Link component={NextLink} href="/admin/historique/">
              Historique
            </Link>{' '}
            liste chaque modification : l&apos;auteur, la date, le produit concerné et les champs qui ont bougé, avec
            l&apos;ancienne et la nouvelle valeur. C&apos;est lu directement dans les commits du dépôt, donc rien ne peut
            être effacé discrètement.
          </Typography>
        </Chapter>

        <Chapter icon="warning" title="En cas de problème">
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Message</TableCell>
                  <TableCell>Ce qu&apos;il faut faire</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {TROUBLES.map(([message, fix]) => (
                  <TableRow key={message}>
                    <TableCell sx={{ fontWeight: 600, minWidth: 180 }}>{message}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{fix}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Divider sx={{ my: 2.5 }} />
          <Button
            component="a"
            href={`https://github.com/${REPO}/tree/main/content/products`}
            target="_blank"
            rel="noopener noreferrer"
            color="inherit"
            startIcon={<Iconify icon="external" size={18} />}
          >
            Voir les fichiers produits sur GitHub
          </Button>
        </Chapter>
      </Stack>
    </>
  );
}
