/* ===== WW3 RTS — General's View War-Room Tactical Overlay (06h-asymview.js) =====
   Smoothly fades in when camera zooms out past dist > 820 OR toggled via the HUD button.
   Draws crisp NATO-style icons, firing ranges, radar sweeps, supply lines, fuel depots,
   radar towers, modular revetments, fake radar decoys (to enemies), and silos (owner/open only).
   Pure 2D Canvas overlay — zero WebGL draw-call overhead. */

const ASYM_GV = {
  on: 0,
  cv: null,
  ctx: null,
  w: 0,
  h: 0
};

function asymGvToggle() {
  ASYM_GV.on = ASYM_GV.on ? 0 : 1;
  if (typeof cam !== 'undefined' && cam && ASYM_GV.on && cam.dist < 900) {
    cam.td = 1150;
  }
}

function _asymGvEnsure() {
  if (ASYM_GV.cv) return ASYM_GV.cv;
  const cv = document.createElement('canvas');
  cv.id = 'asymGvCanvas';
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:8;display:none';
  document.body.append(cv);
  ASYM_GV.cv = cv;
  ASYM_GV.ctx = cv.getContext('2d');
  return cv;
}

function _asymGvProject(wx, wy) {
  if (typeof w2s === 'function') return w2s(wx, wy, 4);
  return null;
}

function asymGvRender() {
  if (typeof G === 'undefined' || !G || !G.teams || (typeof onMenu === 'function' && onMenu())) {
    if (ASYM_GV.cv && ASYM_GV.cv.style.display !== 'none') ASYM_GV.cv.style.display = 'none';
    return;
  }
  const dist = (typeof cam !== 'undefined' && cam) ? cam.dist : 400;
  const alpha = ASYM_GV.on ? 0.92 : Math.max(0, Math.min(0.85, (dist - 820) / 380));
  if (alpha < 0.04) {
    if (ASYM_GV.cv && ASYM_GV.cv.style.display !== 'none') ASYM_GV.cv.style.display = 'none';
    return;
  }
  const cv = _asymGvEnsure();
  if (cv.style.display !== 'block') cv.style.display = 'block';
  const W = window.innerWidth | 0, H = window.innerHeight | 0;
  if (ASYM_GV.w !== W || ASYM_GV.h !== H) {
    ASYM_GV.w = cv.width = W;
    ASYM_GV.h = cv.height = H;
  }
  const c = ASYM_GV.ctx;
  c.clearRect(0, 0, W, H);
  c.save();
  c.globalAlpha = alpha;
  // Subtle tactical tint when fully in General's View
  if (alpha > 0.35) {
    c.fillStyle = `rgba(10, 18, 22, ${(alpha - 0.35) * 0.42})`;
    c.fillRect(0, 0, W, H);
  }
  const me = typeof ME !== 'undefined' ? ME : 0;

  // 1. Supply line links (HQ -> oil/depots/towns)
  const hq = G.ents.find(e => e.isB && !e.dead && e.team === me && e.kind === 'hq');
  if (hq && G.oil) {
    const ph = _asymGvProject(hq.x, hq.y);
    if (ph) {
      c.lineWidth = 1.6;
      for (let i = 0; i < G.oil.length; i++) {
        const o = G.oil[i];
        if (o.dead || o.owner !== me) continue;
        const po = _asymGvProject(o.x, o.y);
        if (!po) continue;
        const cut = typeof lgOilCut === 'function' && lgOilCut(o);
        c.strokeStyle = cut ? 'rgba(234,90,64,0.85)' : 'rgba(90,220,120,0.6)';
        c.setLineDash(cut ? [6, 5] : []);
        c.beginPath(); c.moveTo(ph.x, ph.y); c.lineTo(po.x, po.y); c.stroke();
      }
      c.setLineDash([]);
    }
  }

  // 2. Neutral Map Toys (Fuel Depots & Radar Towers)
  if (G.asymToy) {
    for (let i = 0; i < G.asymToy.length; i++) {
      const ty = G.asymToy[i];
      if (ty.dead) continue;
      const p = _asymGvProject(ty.x, ty.y);
      if (!p) continue;
      c.fillStyle = ty.k === 'fuel' ? '#f29f3a' : (ty.owner === me ? '#58e08a' : ty.owner >= 0 ? '#ea5a40' : '#cdd8d0');
      c.strokeStyle = '#111';
      c.lineWidth = 1.4;
      c.beginPath(); c.arc(p.x, p.y, 7, 0, Math.PI * 2); c.fill(); c.stroke();
      c.font = '700 10px system-ui,sans-serif';
      c.textAlign = 'center';
      c.fillText(ty.k === 'fuel' ? 'FUEL' : 'RADAR', p.x, p.y - 11);
      if (ty.k === 'radar' && ty.owner === me) {
        c.strokeStyle = 'rgba(88,224,138,0.28)';
        c.beginPath(); c.arc(p.x, p.y, 85, 0, Math.PI * 2); c.stroke();
      }
    }
  }

  // 3. Craters & Modular Revetments
  if (G.asymCrater) {
    for (let i = 0; i < G.asymCrater.length; i++) {
      const cr = G.asymCrater[i], p = _asymGvProject(cr.x, cr.y);
      if (!p) continue;
      c.strokeStyle = cr.burn > G.t ? 'rgba(255,110,48,0.7)' : 'rgba(180,170,150,0.45)';
      c.beginPath(); c.arc(p.x, p.y, 5, 0, Math.PI * 2); c.stroke();
    }
  }
  if (G.asymRev) {
    for (let i = 0; i < G.asymRev.length; i++) {
      const rv = G.asymRev[i];
      if (rv.team !== me && !ally(rv.team, me)) continue;
      const p = _asymGvProject(rv.x, rv.y);
      if (!p) continue;
      c.fillStyle = '#e6c85c';
      c.fillRect(p.x - 5, p.y - 5, 10, 10);
      c.font = '700 9px system-ui,sans-serif';
      c.textAlign = 'center';
      c.fillText(rv.k.toUpperCase(), p.x, p.y - 8);
    }
  }

  // 4. Concealed Silos (owner sees always; enemies see only when hatch open 10s!)
  if (G.asymSilo) {
    for (let i = 0; i < G.asymSilo.length; i++) {
      const sl = G.asymSilo[i];
      if (sl.team !== me && !(sl.openT > G.t)) continue;
      const p = _asymGvProject(sl.x, sl.y);
      if (!p) continue;
      c.strokeStyle = sl.openT > G.t ? '#ff5544' : '#58e08a';
      c.lineWidth = 2;
      c.strokeRect(p.x - 8, p.y - 8, 16, 16);
      c.font = '700 9px system-ui,sans-serif';
      c.fillStyle = c.strokeStyle;
      c.textAlign = 'center';
      c.fillText(sl.openT > G.t ? 'SILO OPEN' : 'SILO', p.x, p.y - 11);
    }
  }

  // 5. Fake Radar Decoys (enemies see realistic armored/beacon contacts)
  if (G.asymDecoy) {
    for (let i = 0; i < G.asymDecoy.length; i++) {
      const dc = G.asymDecoy[i], p = _asymGvProject(dc.x, dc.y);
      if (!p) continue;
      c.fillStyle = dc.team === me ? 'rgba(130,220,255,0.55)' : '#ea5a40';
      c.fillRect(p.x - 5, p.y - 4, 10, 8);
      if (dc.team === me) {
        c.font = '700 8px system-ui,sans-serif';
        c.textAlign = 'center';
        c.fillText('DECOY', p.x, p.y - 7);
      }
    }
  }

  // 6. NATO Military Unit Symbols & Range Rings
  for (let i = 0; i < G.ents.length; i++) {
    const e = G.ents[i];
    if (e.dead || e.inTun || (!e.isB && e.team !== me && typeof seenBy === 'function' && !seenBy(me, e))) continue;
    const p = _asymGvProject(e.x, e.y);
    if (!p || p.x < -30 || p.x > W + 30 || p.y < -30 || p.y > H + 30) continue;
    const fr = e.team === me || (typeof ally === 'function' && ally(e.team, me));
    c.strokeStyle = fr ? '#68c8ff' : '#ea5a40';
    c.fillStyle = fr ? 'rgba(30,90,140,0.72)' : 'rgba(140,38,32,0.72)';
    c.lineWidth = 1.4;
    if (e.isB) {
      c.fillRect(p.x - 7, p.y - 7, 14, 14);
      c.strokeRect(p.x - 7, p.y - 7, 14, 14);
    } else {
      c.fillRect(p.x - 6, p.y - 4, 12, 8);
      c.strokeRect(p.x - 6, p.y - 4, 12, 8);
      if (e.s && e.s.cls === 'tank') {
        c.beginPath(); c.ellipse(p.x, p.y, 3.5, 2, 0, 0, Math.PI * 2); c.stroke();
      } else if (e.s && isInf(e.s)) {
        c.beginPath(); c.moveTo(p.x - 5, p.y - 3); c.lineTo(p.x + 5, p.y + 3); c.moveTo(p.x + 5, p.y - 3); c.lineTo(p.x - 5, p.y + 3); c.stroke();
      }
      if (fr && e.s && (e.s.cls === 'arty' || e.kind === 'cbr' || e.kind === 'sam') && e.s.rng > 0) {
        c.strokeStyle = 'rgba(104,200,255,0.18)';
        c.beginPath(); c.arc(p.x, p.y, Math.min(180, e.s.rng * (W / Math.max(1200, dist * 2.2))), 0, Math.PI * 2); c.stroke();
      }
    }
  }

  c.restore();
}

setInterval(() => { try { asymGvRender(); } catch (_) {} }, 120);
