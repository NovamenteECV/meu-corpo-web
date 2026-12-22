/* Vallen Fitness · erros do app: carregado antes de tudo. Anota na tabela meucorpo_erros a mensagem do erro, o arquivo,
   a linha, a tela, a versão, a plataforma e o navegador, para a Gestão ver. Nenhum dado de saúde vai junto.
   No máximo 5 erros por abertura do app, sem repetir o mesmo.
   Criado e desenvolvido por VALLEN TECNOLOGIA */
(function () {
  const URL = "https://swqjqsdpzwcgtwihwttw.supabase.co/rest/v1/meucorpo_erros", KEY = "sb_publishable_pfKC3mv8VL-trq8Fv8iTqQ_GnklcdDe";
  let n = 0;
  const vistos = new Set();
  const token = () => { try { const k = Object.keys(localStorage).find(x => /^sb-.*-auth-token$/.test(x)); const s = k && JSON.parse(localStorage.getItem(k)); return s && s.access_token && s.expires_at * 1000 > Date.now() ? s.access_token : null } catch (e) { return null } };
  /* Nada de dado pessoal na mensagem (5ª rodada, item 3): e-mail, código de acesso, id de conta e números longos (CPF, telefone, cartão)
     saem trocados. Também ajuda a Gestão a juntar o mesmo erro de pessoas diferentes. */
  const limpa = m => m.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[e-mail]")
    .replace(/\beyJ[\w-]+\.[\w-]+(\.[\w-]+)?/g, "[código]").replace(/\b(sb_|sbp_)[\w-]+/g, "[código]")
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "[id]")
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, "[código]")
    .replace(/\+?\(?\d[\d.\-\/() ]{7,}\d/g, "[número]");
  window.MC_ERRO_LIMPA = limpa;
  function manda(msg, arquivo, linha) {
    try {
      msg = limpa(String(msg || "").replace(/\s+/g, " ").trim()).slice(0, 300);
      const arq = String(arquivo || "").split("?")[0].split("/").pop().slice(0, 80), k = msg + "|" + arq + "|" + (linha | 0);
      if (!msg || n >= 5 || vistos.has(k) || /^Script error\.?$/.test(msg)) return;
      vistos.add(k); n++;
      let tela = "";
      try { tela = (typeof tab != "undefined" ? tab : "") + (typeof sub != "undefined" && sub ? "/" + sub : "") } catch (e) {}
      const nativo = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
      const corpo = JSON.stringify({ msg, arquivo: arq, linha: linha | 0, tela: tela.slice(0, 40), versao: (() => { try { return APP_VER } catch (e) { return null } })(), plataforma: nativo ? "android" : /iPhone|iPad|iPod/.test(navigator.userAgent) ? "iphone" : "web", ua: navigator.userAgent.slice(0, 200) });
      const envia = t => fetch(URL, { method: "POST", keepalive: true, headers: Object.assign({ apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, t ? { Authorization: "Bearer " + t } : {}), body: corpo });
      const t = token();
      envia(t).then(r => { if (!r.ok && t) envia(null) }).catch(() => {});
    } catch (e) {}
  }
  // Um arquivo do app não chegou (internet oscilando): sem ele os outros quebram em cadeia e a tela fica parada. Recarrega sozinho,
  // no máximo 3 vezes; se não der, mostra o que fazer. A contagem zera quando o app abre inteiro.
  let faltou = false;
  const tentou = v => { try { if (v === undefined) return +sessionStorage.getItem("mc-recarga") || 0; sessionStorage.setItem("mc-recarga", v) } catch (e) { return 3 } };
  function arquivoFaltou(src) {
    if (faltou) return;
    faltou = true;
    const i = tentou(), arq = String(src).split("?")[0].split("/").pop();
    if (i < 3) { tentou(i + 1); setTimeout(() => location.reload(), 1500 * (i + 1)); return }
    manda("Arquivo do app não carregou: " + arq, arq, 0);
    const av = () => { const d = document.createElement("div"); d.setAttribute("role", "alert"); d.style.cssText = "position:fixed;inset:0;z-index:99999;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center;background:#0f766e;color:#fff;font:600 18px system-ui,sans-serif";
      d.innerHTML = '<div>O app não carregou por inteiro.<br><span style="font-weight:400;font-size:15px">Confira a internet e tente de novo. Seus dados estão guardados.</span></div><button style="padding:12px 22px;border:0;border-radius:12px;background:#fff;color:#0f766e;font:700 16px system-ui,sans-serif">Tentar de novo</button>';
      d.querySelector("button").onclick = () => { tentou(0); location.reload() }; document.body.appendChild(d) };
    document.readyState === "loading" ? addEventListener("DOMContentLoaded", av) : av();
  }
  addEventListener("load", () => { if (!faltou) tentou(0) });
  addEventListener("error", e => {
    if (e.target && e.target !== window) { if (e.target.tagName === "SCRIPT" && e.target.src.startsWith(location.origin + "/")) arquivoFaltou(e.target.src); return }
    if (faltou) return;   // erro em cadeia do arquivo que faltou: não é defeito do app
    manda(e.message, e.filename, e.lineno);
  }, true);
  addEventListener("unhandledrejection", e => { const r = e.reason; manda("Promise: " + (r && r.message || r), r && r.fileName, 0) });
  window.MC_ERRO = manda;
})();
