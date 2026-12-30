'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Snackbar from '@mui/material/Snackbar';
import CircularProgress from '@mui/material/CircularProgress';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ProductList, type VisibilityFilter } from '@/components/admin/ProductList';
import { ProductEditor } from '@/components/admin/ProductEditor';
import { useAdminAuth } from '@/components/admin/AdminAuth';
import { useCatalogue } from '@/components/admin/useCatalogue';
import { emptyDraft, toDraft, toProduct, validate, type ProductDraft } from '@/components/admin/productForm';
import { Iconify } from '@/components/ui/Iconify';
import { deleteProduct, saveProduct, visibilityMessage, type StoredProduct } from '@/lib/github';

type Mode =
  | { kind: 'list' }
  | { kind: 'new' }
  | { kind: 'edit'; slug: string; sha: string };

/**
 * Products: the list and the editor, in one route.
 *
 * Deliberately not a dynamic `[slug]` route. This is a static export, so every
 * page has to exist at build time — a product created here would have no page
 * to edit until the next deploy. One route with a query string sidesteps that
 * entirely and still gives a link worth bookmarking.
 */
export function ProductsView() {
  const { canWrite } = useAdminAuth();
  const { items, loading, source, notice, reload, removeLocal } = useCatalogue();

  const [mode, setMode] = useState<Mode>({ kind: 'list' });
  const [visibility, setVisibility] = useState<VisibilityFilter>('all');
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<StoredProduct | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingSlug, setTogglingSlug] = useState<string | null>(null);

  /**
   * Publishes or hides one product straight from the list.
   *
   * It writes the whole file through the same saveProduct as the editor, so a
   * product cannot end up half-saved, and it carries its own commit message —
   * "Produit masqué : slug" — which is what makes the change legible in
   * Historique instead of melting into the "Produit modifié" pile. Who and
   * when come from the commit itself, signed by the admin's GitHub account.
   *
   * Nothing is written optimistically: the list is reloaded from GitHub after
   * the commit, so the switch shows what the repository actually says rather
   * than what we hoped it would say.
   */
  const toggleHidden = useCallback(
    async (item: StoredProduct) => {
      if (!canWrite || togglingSlug) return;
      if (source !== 'github') {
        setSaveError(
          "La liste affichée vient de la dernière version publiée, pas de GitHub. Rechargez-la avant de changer la visibilité.",
        );
        return;
      }
      const next = !item.product.hidden;
      setTogglingSlug(item.product.slug);
      setSaveError(null);
      try {
        await saveProduct(
          { ...item.product, hidden: next },
          item.sha,
          visibilityMessage(item.product.slug, next),
        );
        setToast(
          next
            ? `« ${item.product.name.fr} » masqué. Il disparaîtra du site dans une minute ou deux.`
            : `« ${item.product.name.fr} » publié. Il paraîtra sur le site dans une minute ou deux.`,
        );
        reload();
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : 'Le changement de visibilité a échoué.');
      } finally {
        setTogglingSlug(null);
      }
    },
    [canWrite, togglingSlug, source, reload],
  );

  const nextOrder = useMemo(
    () => (items.length ? Math.max(...items.map((i) => i.product.order || 0)) + 10 : 10),
    [items],
  );

  const openNew = useCallback(() => {
    setDraft(emptyDraft(nextOrder));
    setShowErrors(false);
    setSaveError(null);
    setMode({ kind: 'new' });
  }, [nextOrder]);

  const openEdit = useCallback((item: StoredProduct) => {
    setDraft(toDraft(item.product));
    setShowErrors(false);
    setSaveError(null);
    setMode({ kind: 'edit', slug: item.product.slug, sha: item.sha });
  }, []);

  const backToList = useCallback(() => {
    setMode({ kind: 'list' });
    setDraft(null);
    setSaveError(null);
  }, []);

  // Deep links: ?nouveau=1, ?p=<slug>, ?v=<filter>. Read once the catalogue is
  // in, and mirrored back into the URL so the page can be reloaded or shared.
  const [linkHandled, setLinkHandled] = useState(false);
  useEffect(() => {
    if (linkHandled || loading) return;
    const params = new URLSearchParams(window.location.search);
    const v = params.get('v');
    if (v === 'hidden' || v === 'visible' || v === 'noprice' || v === 'nowarranty' || v === 'all')
      setVisibility(v);
    const slug = params.get('p');
    if (params.get('nouveau')) openNew();
    else if (slug) {
      const found = items.find((i) => i.product.slug === slug);
      if (found) openEdit(found);
    }
    setLinkHandled(true);
  }, [linkHandled, loading, items, openNew, openEdit]);

  useEffect(() => {
    if (!linkHandled) return;
    const params = new URLSearchParams();
    if (mode.kind === 'new') params.set('nouveau', '1');
    if (mode.kind === 'edit') params.set('p', mode.slug);
    if (mode.kind === 'list' && visibility !== 'all') params.set('v', visibility);
    const query = params.toString();
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
  }, [mode, visibility, linkHandled]);

  const takenSlugs = useMemo(
    () =>
      items
        .map((i) => i.product.slug)
        .filter((slug) => !(mode.kind === 'edit' && slug === mode.slug)),
    [items, mode],
  );

  const errors = useMemo(
    () => (draft && showErrors ? validate(draft, takenSlugs) : {}),
    [draft, showErrors, takenSlugs],
  );

  const onSave = async () => {
    if (!draft) return;
    const problems = validate(draft, takenSlugs);
    setShowErrors(true);
    if (Object.keys(problems).length) {
      setSaveError('Certains champs doivent être corrigés avant l’enregistrement.');
      return;
    }
    if (source !== 'github') {
      setSaveError(
        "La liste affichée vient de la dernière version publiée, pas de GitHub. Rechargez-la avant d'enregistrer, pour ne pas écraser une modification plus récente.",
      );
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      const product = toProduct(draft);
      // Renaming the slug writes a new file; the old one is removed after, so a
      // failure in between leaves the original intact rather than nothing at all.
      const renamedFrom = mode.kind === 'edit' && mode.slug !== product.slug ? mode : null;
      const sha = renamedFrom ? undefined : mode.kind === 'edit' ? mode.sha : undefined;
      await saveProduct(product, sha);
      if (renamedFrom) await deleteProduct(renamedFrom.slug, renamedFrom.sha);

      setToast(
        mode.kind === 'new'
          ? `« ${product.name.fr} » créé. Le site sera à jour dans une minute ou deux.`
          : `« ${product.name.fr} » enregistré. Le site sera à jour dans une minute ou deux.`,
      );
      backToList();
      reload();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "L'enregistrement a échoué.");
    } finally {
      setSaving(false);
    }
  };

  const onConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteProduct(confirmDelete.product.slug, confirmDelete.sha);
      setToast(`« ${confirmDelete.product.name.fr} » supprimé.`);
      removeLocal(confirmDelete.product.slug);
      setConfirmDelete(null);
      backToList();
      reload();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'La suppression a échoué.');
      setConfirmDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const editing = mode.kind !== 'list' && draft;

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalogue"
        title={mode.kind === 'new' ? 'Nouveau produit' : mode.kind === 'edit' ? draft?.name.fr || 'Modifier' : 'Produits'}
        description={
          mode.kind === 'list'
            ? 'Ajouter, modifier, masquer ou supprimer un produit. Chaque enregistrement est un commit sur GitHub, et le site se remet en ligne tout seul.'
            : undefined
        }
        action={
          mode.kind === 'list' ? (
            <Button
              variant="contained"
              onClick={openNew}
              startIcon={<Iconify icon="plus" size={18} />}
              fullWidth
              sx={{ display: { sm: 'none' } }}
            >
              Ajouter un produit
            </Button>
          ) : (
            <Button onClick={backToList} color="inherit" startIcon={<Iconify icon="arrowLeft" size={18} />} fullWidth>
              Retour à la liste
            </Button>
          )
        }
      />

      {notice ? (
        <Alert
          severity={notice.severity}
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={reload} startIcon={<Iconify icon="refresh" size={16} />}>
              Recharger
            </Button>
          }
        >
          {notice.message}
        </Alert>
      ) : null}

      {editing && draft ? (
        <ProductEditor
          draft={draft}
          setDraft={setDraft}
          errors={errors}
          onSave={onSave}
          onCancel={backToList}
          onDelete={
            mode.kind === 'edit'
              ? () => {
                  const found = items.find((i) => i.product.slug === mode.slug);
                  if (found) setConfirmDelete(found);
                }
              : undefined
          }
          saving={saving}
          canWrite={canWrite}
          isNew={mode.kind === 'new'}
          saveError={saveError}
          takenSlugs={takenSlugs}
        />
      ) : (
        <ProductList
          items={items}
          loading={loading}
          canWrite={canWrite}
          visibility={visibility}
          onVisibilityChange={setVisibility}
          onToggleHidden={toggleHidden}
          togglingSlug={togglingSlug}
          onEdit={openEdit}
          onDelete={setConfirmDelete}
          onCreate={openNew}
        />
      )}

      <Dialog open={Boolean(confirmDelete)} onClose={() => !deleting && setConfirmDelete(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Supprimer ce produit ?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            <strong>{confirmDelete?.product.name.fr}</strong> sera retiré du catalogue et sa page
            <code> /boutique/{confirmDelete?.product.slug}/ </code>
            disparaîtra du site à la prochaine mise en ligne.
          </DialogContentText>
          <DialogContentText sx={{ mt: 2 }}>
            Le fichier reste dans l&apos;historique GitHub, donc rien n&apos;est perdu définitivement. Pour le retirer du
            site sans le supprimer, utilisez plutôt « Masqué ».
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(null)} color="inherit" disabled={deleting}>
            Annuler
          </Button>
          <Button
            onClick={onConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={16} color="inherit" /> : <Iconify icon="trash" size={16} />}
          >
            {deleting ? 'Suppression…' : 'Supprimer'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={7000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setToast(null)} variant="filled">
          {toast}
        </Alert>
      </Snackbar>
    </>
  );
}
