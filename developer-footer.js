(() => {
  if (document.querySelector(".ckt-developer-footer")) return;

  const style = document.createElement("style");
  style.textContent = `
    .ckt-developer-footer{
      --ckt-footer-text:#eaf1f5;
      --ckt-footer-muted:#9aabb7;
      --ckt-footer-accent:#55d6c2;
      position:relative;width:100%;box-sizing:border-box;overflow:hidden;
      margin-top:42px;padding:30px 20px 18px;text-align:center;
      color:var(--ckt-footer-text);
      background:radial-gradient(ellipse at 50% -30%,rgba(38,151,143,.22),transparent 58%),linear-gradient(135deg,#0b1420 0%,#101f2c 58%,#0b1d20 100%);
      border-top:1px solid rgba(85,214,194,.42);
      font-family:inherit;
    }
    .ckt-developer-footer:before{content:"";position:absolute;top:0;left:50%;width:min(180px,35%);height:2px;transform:translateX(-50%);background:linear-gradient(90deg,transparent,var(--ckt-footer-accent),transparent)}
    .ckt-developer-footer .ckt-dev-inner{max-width:980px;margin:0 auto}
    .ckt-developer-footer .ckt-dev-kicker{display:inline-flex;align-items:center;gap:8px;color:#a9c1c9;font-size:10px;font-weight:750;letter-spacing:2.1px;text-transform:uppercase}
    .ckt-developer-footer .ckt-dev-kicker:before,.ckt-developer-footer .ckt-dev-kicker:after{content:"";width:19px;height:1px;background:rgba(85,214,194,.55)}
    .ckt-developer-footer .ckt-dev-photo{display:block;width:88px;height:88px;margin:16px auto 0;border-radius:50%;object-fit:cover;object-position:center 34%;border:3px solid rgba(85,214,194,.85);padding:3px;background:rgba(255,255,255,.06);box-shadow:0 0 0 5px rgba(85,214,194,.10),0 10px 28px rgba(0,0,0,.28)}
    .ckt-developer-footer .ckt-dev-name{display:block;margin-top:12px;color:#f2f7f8;font-size:22px;line-height:1.25;letter-spacing:.25px;font-weight:760}
    .ckt-developer-footer .ckt-dev-role{display:block;margin-top:7px;color:#b6c6ce;font-size:12px;letter-spacing:.25px}
    .ckt-developer-footer .ckt-dev-social{display:inline-flex;align-items:center;justify-content:center;gap:9px;margin-top:17px;padding:9px 17px;border:1px solid rgba(85,214,194,.48);border-radius:999px;background:rgba(85,214,194,.08);color:#8ce8d8;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:.2px;transition:background .2s ease,border-color .2s ease,transform .2s ease,box-shadow .2s ease}
    .ckt-developer-footer .ckt-dev-social:hover{background:rgba(85,214,194,.16);border-color:var(--ckt-footer-accent);transform:translateY(-2px);box-shadow:0 7px 24px rgba(0,0,0,.2)}
    .ckt-developer-footer .ckt-dev-social svg{width:15px;height:15px;display:block;flex:none}
    .ckt-developer-footer .ckt-dev-tagline{display:block;margin-top:13px;color:#8297a4;font-size:11px;letter-spacing:.15px}
    .ckt-developer-footer .ckt-dev-divider{height:1px;max-width:720px;margin:22px auto 13px;background:linear-gradient(90deg,transparent,rgba(159,184,193,.2),transparent)}
    .ckt-developer-footer .ckt-dev-copy{display:block;color:#7f929e;font-size:10px;letter-spacing:.2px}
    @media(max-width:600px){.ckt-developer-footer{margin-top:30px;padding:25px 14px 16px}.ckt-developer-footer .ckt-dev-name{font-size:20px}.ckt-developer-footer .ckt-dev-role{font-size:11px;line-height:1.6}.ckt-developer-footer .ckt-dev-social{margin-top:15px}}
    @media(prefers-reduced-motion:reduce){.ckt-developer-footer .ckt-dev-social{transition:none}.ckt-developer-footer .ckt-dev-social:hover{transform:none}}
  `;

  const footer = document.createElement("footer");
  footer.className = "ckt-developer-footer";
  footer.setAttribute("aria-label", "Website developer credit");
  footer.innerHTML = `
    <div class="ckt-dev-inner">
      <span class="ckt-dev-kicker">Website designed &amp; developed by</span>
      <img class="ckt-dev-photo" src="assets/pannu-rajput.jpg.jpg" alt="Pannu Rajput - Website Developer" loading="lazy" decoding="async">
      <strong class="ckt-dev-name">Pannu Rajput</strong>
      <span class="ckt-dev-role">Professional Web Developer <span aria-hidden="true">·</span> Website Design &amp; Development</span>
      <a class="ckt-dev-social" href="https://www.instagram.com/pannu___rajput?cnvx=OXM4bWx2bHh0OW9x" target="_blank" rel="noopener noreferrer" aria-label="Visit Pannu Rajput on Instagram">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.8" r=".8" fill="currentColor" stroke="none"></circle>
        </svg>
        <span>Instagram&nbsp; @pannu___rajput</span>
      </a>
      <span class="ckt-dev-tagline">Thoughtful design. Reliable development. Better digital experiences.</span>
      <div class="ckt-dev-divider" aria-hidden="true"></div>
      <small class="ckt-dev-copy">© ${new Date().getFullYear()} CKT Enterprises. All rights reserved.</small>
    </div>
  `;

  document.head.appendChild(style);
  document.body.appendChild(footer);
})();