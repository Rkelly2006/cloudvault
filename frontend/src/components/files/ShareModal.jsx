import { useState } from 'react';
import { Copy, Mail, Link as LinkIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal';
import { createShare } from '../../api/shares';

export default function ShareModal({ file, open, onClose }) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [link, setLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('email');

  if (!file) return null;

  const handleEmailShare = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createShare({ fileId: file._id, email, permission });
      toast.success(`Shared with ${email}`);
      setEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not share');
    } finally {
      setLoading(false);
    }
  };

  const handlePublic = async () => {
    setLoading(true);
    try {
      const data = await createShare({ fileId: file._id, isPublic: true, permission });
      const url = `${window.location.origin}/s/${data.share.publicToken}`;
      setLink(url);
      toast.success('Public link created');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Share "${file.name}"`}>
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setMode('email')}
          className={`btn ${mode === 'email' ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300' : 'btn-ghost'}`}
        >
          <Mail className="w-4 h-4" /> Share by email
        </button>
        <button
          onClick={() => setMode('link')}
          className={`btn ${mode === 'link' ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300' : 'btn-ghost'}`}
        >
          <LinkIcon className="w-4 h-4" /> Public link
        </button>
      </div>

      {mode === 'email' ? (
        <form onSubmit={handleEmailShare} className="space-y-4">
          <div>
            <label className="label">Recipient email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="name@example.com"
            />
          </div>
          <div>
            <label className="label">Permission</label>
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
              className="input"
            >
              <option value="view">View only</option>
              <option value="download">View + download</option>
              <option value="edit">View + download + edit</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Sharing...' : 'Share'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="label">Permission</label>
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
              className="input"
            >
              <option value="view">View only</option>
              <option value="download">View + download</option>
            </select>
          </div>
          {!link ? (
            <button onClick={handlePublic} disabled={loading} className="btn-primary w-full">
              {loading ? 'Generating...' : 'Generate public link'}
            </button>
          ) : (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
              <input value={link} readOnly className="flex-1 bg-transparent outline-none text-sm" />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(link);
                  toast.success('Copied');
                }}
                className="btn-ghost p-2"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
