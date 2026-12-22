import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Key, Save, Shield, Zap } from 'lucide-react';
import { getProfile, saveProfile, type Profile } from '../lib/db';
import { DEFAULT_GEMINI_MODEL } from '../lib/gemini';
import type { BatchMode } from '../lib/types';

const MODEL_SUGGESTIONS = [
  { id: 'gemini-3.1-flash-lite', label: 'gemini-3.1-flash-lite (Default · Fast)' },
  { id: 'gemini-2.5-flash', label: 'gemini-2.5-flash (Strong Tool Calling)' },
  { id: 'gemini-2.5-pro', label: 'gemini-2.5-pro (Literary & Complex)' },
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>({
    id: 'default',
    name: '',
    apiKeys: ['', ''],
    preferredModel: DEFAULT_GEMINI_MODEL,
    defaultBatchMode: 'act',
  });
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    getProfile().then(p => {
      if (p) {
        setProfile({
          ...p,
          apiKeys: p.apiKeys?.length ? p.apiKeys : ['', ''],
          preferredModel: p.preferredModel || DEFAULT_GEMINI_MODEL,
          defaultBatchMode: p.defaultBatchMode || 'act',
        });
      }
    });
  }, []);

  const handleSave = async () => {
    await saveProfile(profile);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2200);
  };

  return (
    <motion.div
      className="page-container narrow"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <header style={{ marginBottom: '2rem' }}>
        <p className="mono-label" style={{ color: 'var(--amber)', marginBottom: 6 }}>
          Local Browser Engine
        </p>
        <h1 className="font-serif page-title">Director Settings</h1>
        <p className="page-subtitle">
          100% zero-backend BYOK configuration stored privately inside your browser’s IndexedDB.
        </p>
      </header>

      <div className="form-surface">
        <div className="flex justify-between items-center flex-wrap gap-3" style={{ marginBottom: '1.5rem' }}>
          <div className="flex items-center gap-2">
            <Shield size={18} style={{ color: 'var(--amber)' }} />
            <h2 className="font-serif" style={{ margin: 0, fontSize: '1.6rem', fontWeight: 400 }}>
              API Credentials & Rotation
            </h2>
          </div>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="studio-chip is-active"
            style={{ textDecoration: 'none' }}
          >
            Get Gemini Key <ExternalLink size={11} />
          </a>
        </div>

        <div className="field-group">
          <label className="field-label">Director Name</label>
          <input
            className="field-input"
            placeholder="e.g. Akira Kurosawa"
            value={profile.name}
            onChange={e => setProfile({ ...profile, name: e.target.value })}
          />
        </div>

        <div className="field-group">
          <label className="field-label">
            <Key size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} /> Gemini API Key 1 (Primary)
          </label>
          <input
            className="field-input"
            type="password"
            placeholder="AIzaSy..."
            value={profile.apiKeys[0] || ''}
            onChange={e => {
              const next = [...profile.apiKeys];
              next[0] = e.target.value;
              setProfile({ ...profile, apiKeys: next });
            }}
          />
        </div>

        <div className="field-group">
          <label className="field-label">
            <Key size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} /> Gemini API Key 2 (Automatic 429 Failover)
          </label>
          <input
            className="field-input"
            type="password"
            placeholder="AIzaSy... (optional)"
            value={profile.apiKeys[1] || ''}
            onChange={e => {
              const next = [...profile.apiKeys];
              next[1] = e.target.value;
              setProfile({ ...profile, apiKeys: next });
            }}
          />
        </div>

        <div className="field-group">
          <label className="field-label">
            <Zap size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} /> Unified Gemini Model ID
          </label>
          <div className="chip-grid" style={{ marginBottom: 8 }}>
            {MODEL_SUGGESTIONS.map(m => (
              <button
                key={m.id}
                type="button"
                className={`studio-chip ${profile.preferredModel === m.id ? 'is-active' : ''}`}
                onClick={() => setProfile({ ...profile, preferredModel: m.id })}
              >
                {m.id}
              </button>
            ))}
          </div>
          <input
            className="field-input"
            value={profile.preferredModel || ''}
            onChange={e => setProfile({ ...profile, preferredModel: e.target.value })}
            placeholder={DEFAULT_GEMINI_MODEL}
          />
        </div>

        <div className="field-group">
          <label className="field-label">Default Tool-Call Batch Size</label>
          <select
            className="field-input"
            value={profile.defaultBatchMode || 'act'}
            onChange={e => setProfile({ ...profile, defaultBatchMode: e.target.value as BatchMode })}
          >
            <option value="full_story">Whole 3-Act Story in 1 Call</option>
            <option value="act">Act Batch — 5–6 POV Beats per Call (Recommended)</option>
            <option value="beat">Single Beat per Call</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">Pollinations Image API Key (Optional)</label>
          <input
            className="field-input"
            type="password"
            placeholder="sk_..."
            value={profile.pollinationsKey || ''}
            onChange={e => setProfile({ ...profile, pollinationsKey: e.target.value })}
          />
        </div>

        <button className="btn-amber" onClick={handleSave}>
          <Save size={15} /> {isSaved ? 'Saved Locally!' : 'Save Configuration'}
        </button>
      </div>
    </motion.div>
  );
}
