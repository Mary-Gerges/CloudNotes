import { useEffect, useState, useCallback } from 'react';
import { FiLink, FiCopy, FiTrash2, FiCheck, FiPlus } from 'react-icons/fi';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import { sharesApi } from '../../api/resources';
import { notesApi } from '../../api/notes';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../api/client';

const PERMISSIONS = [
  { value: 'view', label: 'Can view' },
  { value: 'edit', label: 'Can edit' },
];

const buildLink = (token) => `${window.location.origin}/shared/${token}`;

export default function ShareModal({ note, open, onClose }) {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(false);

  const [link, setLink] = useState('');
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const loadShares = useCallback(async () => {
    if (!note) return;
    try {
      const { data } = await sharesApi.byMe();
      setShares(data.data.filter((s) => Number(s.note_id) === Number(note.id)));
    } catch {
      // ignore
    }
  }, [note]);

  useEffect(() => {
    if (open) {
      loadShares();
      setLink(note?.share_token ? buildLink(note.share_token) : '');
      setLinkCopied(false);
    }
  }, [open, loadShares, note?.id, note?.share_token]);

  const handleShare = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await notesApi.share(note.id, { email, permission });
      toast.success(`Shared with ${email}`);
      setEmail('');
      await loadShares();
    } catch (err) {
      toast.error(getErrorMessage(err), 'Could not share');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (shareId) => {
    try {
      await sharesApi.revoke(shareId);
      toast.success('Access revoked');
      await loadShares();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handlePermission = async (shareId, value) => {
    try {
      await sharesApi.updatePermission(shareId, value);
      await loadShares();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleGenerateLink = async () => {
    setLinkBusy(true);
    try {
      const { data } = await notesApi.createShareLink(note.id);
      setLink(buildLink(data.token));
      toast.success('Share link created');
    } catch (err) {
      toast.error(getErrorMessage(err), 'Could not create link');
    } finally {
      setLinkBusy(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy the link');
    }
  };

  const handleRevokeLink = async () => {
    setLinkBusy(true);
    try {
      await notesApi.revokeShareLink(note.id);
      setLink('');
      toast.success('Share link revoked');
    } catch (err) {
      toast.error(getErrorMessage(err), 'Could not revoke link');
    } finally {
      setLinkBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Share "${note?.title || 'Note'}"`}>
      <div className="space-y-6">
        <form onSubmit={handleShare} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1"
            />
            <Select value={permission} onChange={(e) => setPermission(e.target.value)} className="w-full sm:w-36 shrink-0">
              {PERMISSIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
            <Button type="submit" loading={loading} className="w-full sm:w-auto shrink-0">
              Share
            </Button>
          </div>
        </form>

        {shares.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Shared with
            </p>
            <div className="space-y-2">
              {shares.map((s) => (
                <div key={s.id} className="flex items-center gap-3 card !p-3">
                  <Avatar name={s.recipient_name} src={s.recipient_avatar} size={32} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                      {s.recipient_name || 'User'}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{s.recipient_email}</p>
                  </div>
                  <Select
                    value={s.permission}
                    onChange={(e) => handlePermission(s.id, e.target.value)}
                    className="w-28"
                  >
                    {PERMISSIONS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </Select>
                  <Button variant="ghost" size="sm" onClick={() => handleRevoke(s.id)}>
                    Revoke
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-slate-200/60 dark:border-slate-700/60 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Share via link
          </p>
          <p className="text-xs text-slate-400 mb-3">
            Anyone with the link can view this note.
          </p>

          {link ? (
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-2 input !py-2 min-w-0">
                <FiLink className="shrink-0 text-slate-400" />
                <span className="text-sm text-slate-700 dark:text-slate-200 truncate">{link}</span>
              </div>
              <Button
                size="sm"
                variant={linkCopied ? 'primary' : 'ghost'}
                icon={linkCopied ? FiCheck : FiCopy}
                onClick={handleCopyLink}
                className="shrink-0"
              >
                {linkCopied ? 'Copied' : 'Copy'}
              </Button>
              <Button
                size="sm"
                variant="danger"
                icon={FiTrash2}
                onClick={handleRevokeLink}
                loading={linkBusy}
                className="shrink-0"
              >
                Revoke
              </Button>
            </div>
          ) : (
            <Button icon={FiPlus} onClick={handleGenerateLink} loading={linkBusy}>
              Generate link
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
