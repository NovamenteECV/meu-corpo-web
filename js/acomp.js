/* Vallen Fitness · acompanhamento de uma pessoa, só de leitura: o mesmo conteúdo no link do profissional (ver.html) e em
   Meus alunos (js/prof.js). Recebe só as partes que o banco devolveu (private.meucorpo_partes).
   Criado e desenvolvido por VALLEN TECNOLOGIA */
window.ACOMP = (function () {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const f1 = (x, d = 1) => x == null || isNaN(x) ? "–" : (+x).toFixed(d).replace(".", ",");
  const fd = d => String(d).length >= 10 ? String(d).slice(0, 10).split("-").reverse().join("/") : d;
  const dias = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const tab = (cab, linhas) => `<table><tr>${cab.map(c => `<th>${c}</th>`).join("")}</tr>${linhas.map(l => `<tr>${l.map(c => `<td${c && c.w ? ' class="w"' : ""}>${esc(c && c.t != null ? c.t : c)}</td>`).join("")}</tr>`).join("")}</table>`;
  function grafico(pts, meta, un) {
    if (pts.length < 2) return `<p class="m">Poucas medidas para o gráfico.</p>`;
    const W = innerWidth < 700 ? 360 : 700, H = 220, vs = pts.map(p => p[1]).concat(meta != null ? [meta] : []), lo = Math.floor(Math.min(...vs) - 1), hi = Math.ceil(Math.max(...vs) + 1), d0 = pts[0][0], sp = Math.max(1, dias(d0, pts[pts.length - 1][0])), X = d => 40 + dias(d0, d) / sp * (W - 56), Y = v => 14 + (hi - v) / (hi - lo) * (H - 42);
    const mm = pts.length >= 4 ? pts.map(a => [a[0], pts.filter(b => b[0] <= a[0] && dias(b[0], a[0]) < 7).reduce((s, b, i, arr) => s + b[1] / arr.length, 0)]) : [];
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Gráfico">${[lo, (lo + hi) / 2, hi].map(v => `<line x1="40" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e5eaf0"/><text x="2" y="${Y(v) + 4}" font-size="12" fill="#64748b">${f1(v, v % 1 ? 1 : 0)}</text>`).join("")}${meta != null ? `<line x1="40" x2="${W - 10}" y1="${Y(meta)}" y2="${Y(meta)}" stroke="#16a34a" stroke-dasharray="5 5"/><text x="${W - 12}" y="${Y(meta) - 5}" font-size="12" text-anchor="end" fill="#16a34a">meta ${f1(meta, 1)} ${un}</text>` : ""}${mm.length ? `<polyline fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6 4" points="${mm.map(a => X(a[0]).toFixed(1) + "," + Y(a[1]).toFixed(1)).join(" ")}"/>` : ""}<polyline fill="none" stroke="#0d9488" stroke-width="3" stroke-linejoin="round" points="${pts.map(a => X(a[0]).toFixed(1) + "," + Y(a[1]).toFixed(1)).join(" ")}"/>${pts.map(a => `<circle cx="${X(a[0]).toFixed(1)}" cy="${Y(a[1]).toFixed(1)}" r="3.5" fill="#0d9488"/>`).join("")}<text x="40" y="${H - 6}" font-size="12" fill="#64748b">${fd(d0)}</text><text x="${W - 10}" y="${H - 6}" font-size="12" text-anchor="end" fill="#64748b">${fd(pts[pts.length - 1][0])}</text></svg>${mm.length ? `<p class="m">Linha verde: medidas. Tracejada laranja: média de 7 dias.</p>` : ""}`;
  }
  return function (d) {
      /* ficha mandada pelo professor: o nome dela, se veio junto (d.tn); senão, a letra */
      const nomeT = k => { k = String(k || ""); return /^P[0-9a-f]{8}F\d$/.test(k) ? d.tn && d.tn[k] || "Treino do professor, ficha " + String.fromCharCode(64 + +k.slice(-1)) : "Treino " + k.replace(/^S(?=[A-Z]$)/, "") };
      const P = d.partes || [], L = d.log || {}, ks = Object.keys(L).filter(k => /^\d{4}-\d\d-\d\d$/.test(k)).sort(), h = [];
      const pes = ks.filter(k => L[k].peso != null).map(k => [k, +L[k].peso]), cin = ks.filter(k => L[k].cint != null).map(k => [k, +L[k].cint]);
      const kp = [];
      if (pes.length) { const u = pes[pes.length - 1][1]; kp.push([f1(u, 1) + " kg", "peso em " + fd(pes[pes.length - 1][0])], [(u - pes[0][1] > 0 ? "+" : "") + f1(u - pes[0][1], 1) + " kg", "desde " + fd(pes[0][0])]); if (d.alt) kp.push([f1(u / ((d.alt / 100) ** 2), 1), "IMC"]) }
      if (cin.length) kp.push([f1(cin[cin.length - 1][1], 1) + " cm", "cintura"]);
      if (kp.length) h.push(`<div class="kp">${kp.map(x => `<div><b>${esc(x[0])}</b><small>${esc(x[1])}</small></div>`).join("")}</div>`);
      if (P.includes("peso")) h.push(`<div class="c"><h2>Peso</h2>${grafico(pes, d.meta != null ? +d.meta : null, "kg")}${tab(["Data", "Peso (kg)"], pes.slice().reverse().slice(0, 40).map(p => [fd(p[0]), f1(p[1], 2)]))}</div>`);
      if (P.includes("medidas")) h.push(`<div class="c"><h2>Cintura (umbigo)</h2>${grafico(cin, null, "cm")}${tab(["Data", "Cintura (cm)"], cin.slice().reverse().slice(0, 40).map(p => [fd(p[0]), f1(p[1], 1)]))}</div>`);
      if (P.includes("habitos")) {
        const hoje = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), M = d.metas || {};
        const med = (c, n) => { const x = ks.filter(k => dias(k, hoje) >= 0 && dias(k, hoje) < n && L[k][c] != null).map(k => +L[k][c]); return x.length ? x.reduce((s, y) => s + y, 0) / x.length : null };
        const mil = y => Math.round(y).toLocaleString("pt-BR"), H = [["agua", "Água", y => f1(y, 1) + " L"], ["prot", "Proteína", y => mil(y) + " g"], ["kcal", "Calorias", y => mil(y) + " kcal"], ["passos", "Passos", mil], ["sono", "Sono", y => f1(y, 1) + " h"]].map(([c, n, f]) => [n, ...[7, 30].map(q => { const y = med(c, q); return y == null ? "–" : f(y) }), M[c] ? f(+M[c]) : "–"]).filter(l => l[1] !== "–" || l[2] !== "–");
        h.push(`<div class="c"><h2>Hábitos (média por dia)</h2>${H.length ? tab(["", "7 dias", "30 dias", "Meta"], H) : `<p class="m">Nada registrado nos últimos 30 dias.</p>`}</div>`);
      }
      if (P.includes("bio")) { const B = (d.bios || []).slice().sort((a, b) => a.d < b.d ? 1 : -1); h.push(`<div class="c"><h2>Bioimpedância</h2>${B.length ? tab(["Data", "Peso", "Gordura kg", "Gordura %", "Músculo kg", "Visceral", "TMB"], B.map(x => [fd(x.d), f1(x.peso), f1(x.gk), f1(x.gp), f1(x.mus), x.vis ?? "–", x.tmb ? Math.round(x.tmb) : "–"])) : `<p class="m">Nenhuma registrada.</p>`}</div>`) }
      if (P.includes("exames")) { const R = (d.ex && d.ex.r) || [], H2 = Object.entries(d.exh || {}).flatMap(([n, a]) => (a || []).map(x => [n, fd(x[0]), String(x[1]).replace(".", ",")])); h.push(`<div class="c"><h2>Exames${d.ex && d.ex.d ? " · " + esc(d.ex.d) : ""}</h2>${R.length ? tab(["Exame", "Resultado", "Referência"], R.map(x => [x[0], { t: x[1], w: !!x[3] }, x[2] || "–"])) : `<p class="m">Nenhum registrado.</p>`}${H2.length ? `<h2 style="margin-top:14px">Resultados adicionados depois</h2>${tab(["Exame", "Data", "Valor"], H2)}` : ""}</div>`) }
      if (P.includes("sinais")) [["pa", "Pressão arterial"], ["gl", "Glicemia"]].forEach(([t, n]) => {
        const G = (d.sinais || []).filter(x => x && x.t === t).sort((a, b) => a.d + a.h < b.d + b.h ? 1 : -1), MO = { jejum: "Em jejum", pos: "2 h após comer", antes: "Antes de comer", dormir: "Ao deitar" };
        if (G.length) h.push(`<div class="c"><h2>${n} · ${G.length} medida(s)</h2>${t === "pa" ? tab(["Data", "Hora", "Pressão (mmHg)", "Batimentos"], G.slice(0, 60).map(x => [fd(x.d), x.h, { t: x.a + " por " + x.b, w: x.a >= 180 || x.b >= 110 }, x.fc ?? "–"])) : tab(["Data", "Hora", "Glicemia (mg/dL)", "Momento"], G.slice(0, 60).map(x => [fd(x.d), x.h, { t: x.g, w: x.g < 70 || x.g >= 250 }, MO[x.m] || "Outra hora"]))}</div>`);
      });
      if (P.includes("treinos")) { const T = (d.ses || []).slice().sort((a, b) => a.d < b.d ? 1 : -1); h.push(`<div class="c"><h2>Treinos · ${T.length} registrado(s)</h2>${T.length ? tab(["Data", "Treino", "Duração", "Esforço (RPE)"], T.slice(0, 40).map(s => [fd(s.d), nomeT(s.key), s.dur ? s.dur + " min" : "–", s.rpe ?? "–"])) : `<p class="m">Nenhum registrado.</p>`}</div>`) }
      return h.join("");
  };
})();
