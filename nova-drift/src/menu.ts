export function showMenu(container: HTMLElement): void {
  container.innerHTML = `
    <div style="
      width:100%; height:100%;
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      background:#0a0a1a; gap:16px;
    ">
      <h1 style="
        font-family:'Orbitron',monospace; font-size:52px; font-weight:900;
        color:#00ffff; letter-spacing:8px;
        text-shadow: 0 0 10px #00ffff, 0 0 30px #00ffff, 0 0 60px #00ffff;
        animation: pulse 2s ease-in-out infinite;
      ">NOVA DRIFT</h1>
      <p style="
        font-family:'Orbitron',monospace; font-size:12px; color:#8b5cf6;
        letter-spacing:3px; margin-bottom:32px;
      ">A Neon Synthwave Asteroids Experience</p>

      <a href="#/v1" data-version="v1" class="menu-btn" style="display:flex">
        <span class="btn-label">V1 — ENGINE</span>
        <span class="btn-sub">Core gameplay · White shapes on black</span>
      </a>
      <a href="#/v2" data-version="v2" class="menu-btn" style="display:none">
        <span class="btn-label">V2 — NEON</span>
        <span class="btn-sub">Neon synthwave visuals · Glow &amp; particles</span>
      </a>
      <a href="#/v3" data-version="v3" class="menu-btn" style="display:none">
        <span class="btn-label">V3 — COMPLETE</span>
        <span class="btn-sub">Full experience · Audio &amp; power-ups</span>
      </a>

      <style>
        @keyframes pulse {
          0%,100% { text-shadow: 0 0 10px #00ffff, 0 0 30px #00ffff, 0 0 60px #00ffff; }
          50% { text-shadow: 0 0 20px #00ffff, 0 0 50px #00ffff, 0 0 100px #00ffff; }
        }
        .menu-btn {
          display: flex; flex-direction: column; align-items: center;
          width: 320px; padding: 16px 24px;
          background: #1a1a2e; border: 1px solid #00ffff;
          border-radius: 4px; text-decoration: none;
          box-shadow: 0 0 8px #00ffff44;
          transition: box-shadow 0.2s, transform 0.2s;
          cursor: pointer;
        }
        .menu-btn:hover {
          box-shadow: 0 0 20px #00ffff, 0 0 40px #00ffff44;
          transform: scale(1.03);
        }
        .btn-label {
          font-family: 'Orbitron', monospace; font-size: 14px; font-weight: 700;
          color: #fff; letter-spacing: 2px;
        }
        .btn-sub {
          font-family: 'Orbitron', monospace; font-size: 9px;
          color: #8b5cf6; letter-spacing: 1px; margin-top: 4px;
        }
      </style>
    </div>
  `
}

/** Enable a version button. Called by later agents. */
export function enableVersionButton(version: 'v2' | 'v3'): void {
  const btn = document.querySelector(`[data-version="${version}"]`) as HTMLElement | null
  if (btn) btn.style.display = 'flex'
}
