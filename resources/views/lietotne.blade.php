<!doctype html>
<html lang="lv" data-theme="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Physix – fizikas mācību platforma</title>
    <meta name="description" content="Interaktīva fizikas mācību platforma latviešu valodā: teorija, simulācijas, testi un skolotājs." />
    <meta property="og:title" content="Physix – fizikas mācību platforma" />
    <meta property="og:description" content="Interaktīva fizikas mācību platforma latviešu valodā: teorija, simulācijas, testi un skolotājs." />
    <meta property="og:url" content="https://physix-01-two.vercel.app/" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="canonical" href="https://physix-01-two.vercel.app/" />
    <link rel="icon" type="image/svg+xml" href="/logo.svg" />
    <meta name="theme-color" content="#000000" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div class="bg-orbs" aria-hidden="true"><i></i><i></i><i></i></div>

    <div class="topbar">
      <button id="menu-btn" class="icon-btn" aria-label="Izvēlne" aria-expanded="false">
        <svg class="mono-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
      <a class="brand-mini" href="#/sakums"><img src="/logo.svg" alt="" />Physix</a>
      <button id="theme-btn-top" class="icon-btn" aria-label="Mainīt motīvu" title="Tumšais / gaišais režīms"></button>
    </div>

    <div class="app">
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="#/sakums">
          <img src="/logo.svg" alt="" width="28" />
          <span><b>Physix</b></span>
        </a>
        <nav id="nav" aria-label="Galvenā navigācija">
          <a href="#/sakums" data-route="sakums"><span class="nav-ic"><svg class="mono-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/></svg></span><span>Sākums</span></a>
          <a href="#/kurss" data-route="kurss"><span class="nav-ic"><svg class="mono-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/></svg></span><span>Nodarbības</span></a>
          <a href="#/simulacijas" data-route="simulacijas"><span class="nav-ic"><svg class="mono-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6"/><path d="M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/></svg></span><span>Simulācijas</span></a>
          <a href="#/eksameni" data-route="eksameni"><span class="nav-ic"><svg class="mono-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8.5 12 2.5 2.5 4.8-5"/></svg></span><span>Eksāmeni</span></a>
        </nav>
        <div class="side-footer" id="side-footer"></div>
      </aside>
      <div class="scrim" id="scrim"></div>
      <div class="main-col">
        <main id="view" class="view"></main>
        <footer class="site-footer">
          <div class="footer-brand">
            <span>© 2026 Physix</span>
            <a
              href="https://jalatvia.lv"
              target="_blank"
              rel="noopener noreferrer"
              class="footer-ja-link"
              aria-label="Junior Achievement Latvia — Skolēnu mācību uzņēmums"
            >
              <img
                src="/assets/aistudio/JA_SMU_final-01_eb80ea6b.png"
                alt="Junior Achievement Latvia — Skolēnu mācību uzņēmums"
                class="footer-ja-logo"
              />
            </a>
          </div>
          <nav class="row" aria-label="Juridiskā informācija" style="gap:14px">
            <a href="#/noteikumi">Lietošanas noteikumi</a>
            <a href="#/privatums">Privātuma politika</a>
            <a href="#/sikdatnes">Sīkdatņu politika</a>
          </nav>
        </footer>
      </div>
    </div>

    <div id="toasts" aria-live="polite"></div>
    {{-- servera dati kontam: account.ts tos nolasa uzreiz, bez gaidīšanas --}}
    <script>
      window.PHYSIX = @json($serveris);
    </script>
    @vite('src/main.ts')
  </body>
</html>
