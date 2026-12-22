import { useStore } from '@/store'
import { PROVIDERS } from '@/services/sources/providers'
import { clearApiCache } from '@/services/sources/http'
import { toast } from '@/components/Toast'

export default function Privacy() {
  const { prefs, setPrefs } = useStore()
  return (
    <div className="wrap-narrow page-in" style={{ paddingBottom: 'var(--s8)' }}>
      <header className="pagehead stack"><p className="eyebrow">Privacy &amp; sources</p><h1>Exactly what leaves your browser</h1></header>
      <div className="stack prose" style={{ maxWidth: 'none' }}>
        <div className="callout"><strong style={{ color: 'var(--text)' }}>Short version.</strong> MINDSCAPE has no accounts, no analytics and no server of its own. Your profile, journal, progress and cards are stored only on this device. Fetching live information from public knowledge sources does send ordinary network requests to those services.</div>

        <h2 style={{ fontSize: 'var(--t-xl)', marginTop: 'var(--s6)' }}>What stays on your device</h2>
        <ul><li>Display name, profile picture, interests, bookmarks, journal, quiz history, earned cards and preferences.</li><li>A cache of source responses, so pages work offline and we make fewer requests.</li><li>Cards are rendered locally; PNGs are never uploaded.</li></ul>

        <h2 style={{ fontSize: 'var(--t-xl)', marginTop: 'var(--s6)' }}>What is sent, and to whom</h2>
        <p>When you open a concept page (and live sources are on), your browser requests public data from the providers below. The request contains only the <em>concept's public name</em> as a search term — never your name, notes, progress or any profile data. However, as with any website visit, each provider can see your <strong>IP address, browser type and the time of the request</strong>, and image files are loaded directly from the provider's servers. MINDSCAPE is not anonymous at the network level; if that matters to you, switch live sources off or use a VPN.</p>
        <p className="note">MINDSCAPE sets no cookies, sends no referrer and no identifying headers with these requests.</p>

        <div className="card stack" style={{ marginTop: 'var(--s5)' }}>
          <label className="row"><input type="checkbox" checked={prefs.liveSources} onChange={(e) => setPrefs({ liveSources: e.target.checked })} /> <span>Fetch live information from public sources</span></label>
          <label className="row"><input type="checkbox" checked={prefs.lowData} onChange={(e) => setPrefs({ lowData: e.target.checked })} /> <span>Low-data mode (no images or live requests)</span></label>
          <div className="row"><label htmlFor="mot">Motion</label>
            <select id="mot" className="field" style={{ width: 'auto' }} value={prefs.motion} onChange={(e) => setPrefs({ motion: e.target.value as 'system' })}>
              <option value="system">Follow my system setting</option><option value="reduce">Reduce motion</option><option value="full">Full motion</option></select></div>
          <div><button className="btn btn-sm" onClick={async () => { await clearApiCache(); toast('Source cache cleared') }}>Clear cached source data</button></div>
        </div>

        <h2 style={{ fontSize: 'var(--t-xl)', marginTop: 'var(--s6)' }}>Integrated sources</h2>
        <div style={{ display: 'grid', gap: 'var(--s3)' }}>
          {PROVIDERS.map((p) => (
            <div key={p.id} className="card" style={{ padding: 'var(--s4)' }}>
              <div className="spread"><strong><a href={p.homepage} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>{p.name}</a></strong><a className="note" href={p.docs} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>API docs</a></div>
              <dl style={{ margin: '.6rem 0 0', display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '.25rem 1rem', fontSize: 'var(--t-sm)' }}>
                <dt className="dim">Auth</dt><dd style={{ margin: 0 }}>{p.auth}</dd><dt className="dim">Limits</dt><dd style={{ margin: 0 }}>{p.rateLimit}</dd><dt className="dim">Licence</dt><dd style={{ margin: 0 }}>{p.license}</dd><dt className="dim">Used for</dt><dd style={{ margin: 0 }}>{p.notes}</dd></dl>
            </div>))}
        </div>
        <h2 style={{ fontSize: 'var(--t-xl)', marginTop: 'var(--s6)' }}>About the written content</h2>
        <p>The explanations on concept pages are summaries written with AI assistance to be consistent with the cited sources. They are labelled as such, they have not been independently fact-checked by a human editor, and they link to the sources so you can verify them. Content fetched live is shown with its provider's own attribution and licence.</p>
        <h2 style={{ fontSize: 'var(--t-xl)', marginTop: 'var(--s6)' }}>Achievements</h2>
        <p>Knowledge Cards are learning milestones inside MINDSCAPE. They are not academic qualifications, certificates or accredited credentials, and they are generated on your own device, so they cannot be independently verified.</p>
      </div>
    </div>
  )
}
