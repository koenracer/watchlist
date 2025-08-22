'use client';

import { useEffect, useState } from 'react';

type MediaType = 'MOVIE' | 'SHOW';
type Status = 'PLANNED' | 'WATCHING' | 'COMPLETED';

type Item = {
  id: number;
  title: string;
  type: MediaType;
  status: Status;
  season?: number | null;
  episode?: number | null;
  currentHour?: number | null;
  currentMinute?: number | null;
  notes?: string | null;
  updatedAt: string;
};

const statusLabels: Record<Status, string> = {
  PLANNED: 'Op lijst',
  WATCHING: 'Bezig',
  COMPLETED: 'Bekeken',
};

export default function Client() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    type: 'MOVIE' as MediaType,
    totalSeasons: '',
    totalEpisodes: '',
    notes: '',
  });

  async function load() {
    setLoading(true);
    const res = await fetch('/api/items', { cache: 'no-store' });
    const data = await res.json();
    setItems(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    const body: any = {
      title: form.title.trim(),
      type: form.type,
      notes: form.notes.trim() || undefined,
    };
    if (form.type === 'SHOW') {
      if (form.totalSeasons) body.totalSeasons = Number(form.totalSeasons);
      if (form.totalEpisodes) body.totalEpisodes = Number(form.totalEpisodes);
    }
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setForm({ title: '', type: form.type, totalSeasons: '', totalEpisodes: '', notes: '' });
      load();
    } else {
      alert('Fout bij toevoegen');
    }
  }

  async function update(id: number, patch: Partial<Item>) {
    await fetch(`/api/items/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    load();
  }

  async function remove(id: number) {
    if (!confirm('Verwijderen?')) return;
    await fetch(`/api/items/${id}`, { method: 'DELETE' });
    load();
  }

  const watching = items.filter(i => i.status === 'WATCHING');
  const planned = items.filter(i => i.status === 'PLANNED');
  const completed = items.filter(i => i.status === 'COMPLETED');

  function renderItem(it: Item) {
    return (
      <div key={it.id} className="item">
        <div style={{ display:'grid', gap:6 }}>
          <div className="row" style={{ alignItems:'baseline' }}>
            <h3>{it.title}</h3>
            <span className="badge">{it.type === 'MOVIE' ? 'Film' : 'Serie'}</span>
            <span className="badge">{statusLabels[it.status]}</span>
          </div>

          {it.type === 'SHOW' && (
            <div className="row">
              <span>S</span>
              <input type="number" min={1} value={it.season ?? 1}
                onChange={e => update(it.id, { season: Number(e.target.value), status: 'WATCHING' })}
                style={{ width: 60 }}
              />
              <span>E</span>
              <input type="number" min={1} value={it.episode ?? 1}
                onChange={e => update(it.id, { episode: Number(e.target.value), status: 'WATCHING' })}
                style={{ width: 60 }}
              />
            </div>
          )}

          <div className="row">
            <span>Uur</span>
            <input type="number" min={0} value={it.currentHour ?? 0}
              onChange={e => update(it.id, { currentHour: Number(e.target.value), status: 'WATCHING' })}
              style={{ width: 80 }}
            />
            <span>Minuut</span>
            <input type="number" min={0} max={59} value={it.currentMinute ?? 0}
              onChange={e => update(it.id, { currentMinute: Number(e.target.value), status: 'WATCHING' })}
              style={{ width: 80 }}
            />
          </div>

          {it.notes && <small className="muted">📝 {it.notes}</small>}
        </div>

        <div className="actions" style={{ minWidth: 250, justifyContent:'flex-end' }}>
          {it.status !== 'WATCHING' && <button className="ghost" onClick={() => update(it.id, { status: 'WATCHING' })}>Markeer bezig</button>}
          {it.status !== 'COMPLETED' && <button className="ghost" onClick={() => update(it.id, { status: 'COMPLETED' })}>Bekeken</button>}
          {it.status !== 'PLANNED' && <button className="ghost" onClick={() => update(it.id, { status: 'PLANNED' })}>Terug naar lijst</button>}
          <button className="danger" onClick={() => remove(it.id)}>Verwijderen</button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid">
      <section className="card">
        <h2>Bezig met kijken</h2>
        {watching.length === 0 && <small className="muted">Nog niets bezig.</small>}
        <div className="list">{watching.map(renderItem)}</div>
      </section>

      <section className="card">
        <h2>Nieuw item toevoegen</h2>
        <form onSubmit={addItem} className="grid">
          <div className="row">
            <input
              placeholder="Titel"
              value={form.title}
              onChange={e => setForm(s => ({ ...s, title: e.target.value }))}
              required
              style={{ flex:1, minWidth:220 }}
            />
            <select value={form.type} onChange={e => setForm(s => ({ ...s, type: e.target.value as MediaType }))}>
              <option value="MOVIE">Film</option>
              <option value="SHOW">Serie</option>
            </select>
          </div>

          {form.type === 'SHOW' && (
            <div className="row">
              <input type="number" min={1} placeholder="Totaal seizoenen" value={form.totalSeasons}
                onChange={e => setForm(s => ({ ...s, totalSeasons: e.target.value }))}
              />
              <input type="number" min={1} placeholder="Totaal afleveringen" value={form.totalEpisodes}
                onChange={e => setForm(s => ({ ...s, totalEpisodes: e.target.value }))}
              />
            </div>
          )}

          <textarea placeholder="Notities (opt.)" value={form.notes}
            onChange={e => setForm(s => ({ ...s, notes: e.target.value }))} rows={2} />

          <div className="actions"><button type="submit">Toevoegen</button></div>
        </form>
      </section>

      <section className="card">
        <h2>Kijklijst</h2>
        {planned.length === 0 && <small className="muted">Geen films/series op de lijst.</small>}
        <div className="list">{planned.map(renderItem)}</div>
      </section>

      <section className="card">
        <h2>Al bekeken</h2>
        {completed.length === 0 && <small className="muted">Nog niets bekeken.</small>}
        <div className="list">{completed.map(renderItem)}</div>
      </section>
    </div>
  );
}
