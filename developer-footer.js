(() => {
  if (document.querySelector(".ckt-unified-footer")) return;

  const oldFooter = document.querySelector("footer.site-footer");
  if (oldFooter) oldFooter.remove();

  const style = document.createElement("style");
  style.textContent = `
    .ckt-unified-footer{--ckt-text:#eaf1f5;--ckt-muted:#9aabb7;--ckt-accent:#55d6c2;position:relative;box-sizing:border-box;width:100%;margin-top:42px;padding:34px 22px 18px;color:var(--ckt-text);background:radial-gradient(ellipse at 18% -25%,rgba(38,151,143,.18),transparent 48%),linear-gradient(135deg,#0b1420 0%,#101f2c 58%,#0b1d20 100%);border-top:1px solid rgba(85,214,194,.42);font-family:inherit;overflow:hidden}
    .ckt-unified-footer:before{content:"";position:absolute;top:0;left:12%;width:76%;height:2px;background:linear-gradient(90deg,transparent,var(--ckt-accent),transparent)}
    .ckt-unified-footer .ckt-uf-grid{max-width:1080px;margin:0 auto;display:grid;grid-template-columns:1.15fr .85fr;gap:34px;align-items:center}
    .ckt-unified-footer .ckt-uf-business{padding:4px 22px 4px 4px;border-right:1px solid rgba(159,184,193,.2)}
    .ckt-unified-footer .ckt-uf-logo{display:block;width:min(210px,75%);height:auto;max-height:66px;object-fit:contain;object-position:left center;margin-bottom:15px}
    .ckt-unified-footer .ckt-uf-description{max-width:480px;margin:0 0 14px;color:#b6c6ce;font-size:13px;line-height:1.7}
    .ckt-unified-footer .ckt-uf-contact{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0 0 15px}
    .ckt-unified-footer .ckt-uf-contact a,.ckt-unified-footer .ckt-uf-links a{color:#8ce8d8;text-decoration:none;font-size:12px}
    .ckt-unified-footer .ckt-uf-links{display:flex;flex-wrap:wrap;gap:8px 15px}
    .ckt-unified-footer .ckt-uf-links a{color:#a8bbc4}
    .ckt-unified-footer .ckt-uf-links a:hover,.ckt-unified-footer .ckt-uf-contact a:hover{color:#fff}
    .ckt-unified-footer .ckt-uf-dev{text-align:center;padding:4px}
    .ckt-unified-footer .ckt-uf-kicker{display:block;color:#a9c1c9;font-size:10px;font-weight:750;letter-spacing:1.8px;text-transform:uppercase}
    .ckt-unified-footer .ckt-uf-photo{display:block;width:82px;height:82px;margin:13px auto 0;border-radius:50%;object-fit:cover;object-position:center 34%;border:3px solid rgba(85,214,194,.85);padding:3px;background:rgba(255,255,255,.06);box-shadow:0 0 0 5px rgba(85,214,194,.10),0 10px 28px rgba(0,0,0,.28)}
    .ckt-unified-footer .ckt-uf-name{display:block;margin-top:11px;color:#f2f7f8;font-size:21px;line-height:1.25;font-weight:760}
    .ckt-unified-footer .ckt-uf-role{display:block;margin-top:6px;color:#b6c6ce;font-size:11px;line-height:1.6}
    .ckt-unified-footer .ckt-uf-social{display:inline-flex;align-items:center;gap:8px;margin-top:14px;padding:9px 15px;border:1px solid rgba(85,214,194,.48);border-radius:999px;background:rgba(85,214,194,.08);color:#8ce8d8;text-decoration:none;font-size:12px;font-weight:700;transition:all .2s ease}
    .ckt-unified-footer .ckt-uf-social:hover{background:rgba(85,214,194,.16);border-color:var(--ckt-accent);transform:translateY(-2px)}
    .ckt-unified-footer .ckt-uf-social svg{width:15px;height:15px}
    .ckt-unified-footer .ckt-uf-tagline{display:block;margin-top:10px;color:#8297a4;font-size:10px;line-height:1.5}
    .ckt-unified-footer .ckt-uf-disclaimer{max-width:1080px;margin:22px auto 0;padding-top:14px;border-top:1px solid rgba(159,184,193,.15);color:#81939e;font-size:10px;line-height:1.6;text-align:center}
    .ckt-unified-footer .ckt-uf-copy{display:block;margin-top:7px;color:#a0b0b9}
    @media(max-width:680px){.ckt-unified-footer{margin-top:30px;padding:27px 16px 17px}.ckt-unified-footer .ckt-uf-grid{grid-template-columns:1fr;gap:23px}.ckt-unified-footer .ckt-uf-business{padding:0 0 21px;border-right:0;border-bottom:1px solid rgba(159,184,193,.2);text-align:center}.ckt-unified-footer .ckt-uf-logo{margin:0 auto 13px;object-position:center}.ckt-unified-footer .ckt-uf-description{margin-left:auto;margin-right:auto}.ckt-unified-footer .ckt-uf-contact,.ckt-unified-footer .ckt-uf-links{justify-content:center}.ckt-unified-footer .ckt-uf-name{font-size:20px}}
    @media(prefers-reduced-motion:reduce){.ckt-unified-footer .ckt-uf-social{transition:none}.ckt-unified-footer .ckt-uf-social:hover{transform:none}}
  `;
  const footer=document.createElement("footer");
  footer.className="ckt-unified-footer";
  footer.setAttribute("aria-label","CKT Enterprises website and developer information");
  footer.innerHTML=`
    <div class="ckt-uf-grid">
      <section class="ckt-uf-business" aria-label="CKT Enterprises website details">
        <img class="ckt-uf-logo" src="assets/ckt-enterprises-logo.png" alt="CKT Enterprises logo" loading="lazy">
        <p class="ckt-uf-description">Thoughtful solar solutions for homes and businesses in Aurangabad, Nabinagar and across Bihar.</p>
        <div class="ckt-uf-contact">
          <a href="tel:+919555866196">Call: +91 95558 66196</a>
          <a href="mailto:helpdesk@gmail.com">helpdesk@gmail.com</a>
        </div>
        <nav class="ckt-uf-links" aria-label="Footer navigation">
          <a href="index.html">Home</a><a href="about.html">About Us</a><a href="calculator.html">Solar Calculator</a><a href="subsidy.html">Subsidy Details</a><a href="https://pmsuryaghar.gov.in/" target="_blank" rel="noopener noreferrer">PM Surya Ghar Portal ↗</a>
        </nav>
      </section>
      <section class="ckt-uf-dev" aria-label="Website developer details">
        <span class="ckt-uf-kicker">Designed &amp; developed by</span>
        <img class="ckt-uf-photo" src="assets/pannu-rajput.jpg.jpg" alt="Pannu Rajput - Website Developer" loading="lazy" decoding="async">
        <strong class="ckt-uf-name">Pannu Rajput</strong>
        <span class="ckt-uf-role">Professional Web Developer<br>Website Design &amp; Development</span>
        <a class="ckt-uf-social" href="https://www.instagram.com/pannu___rajput?cnvx=OXM4bWx2bHh0OW9x" target="_blank" rel="noopener noreferrer" aria-label="Visit Pannu Rajput on Instagram">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.8" r=".8" fill="currentColor" stroke="none"></circle></svg>
          <span>@pannu___rajput</span>
        </a>
        <span class="ckt-uf-tagline">Thoughtful design. Reliable development. Better digital experiences.</span>
      </section>
    </div>
    <div class="ckt-uf-disclaimer">Scheme details, eligibility and subsidy approvals are governed by current official guidelines. Please verify information on the government portal.<small class="ckt-uf-copy">© ${new Date().getFullYear()} CKT Enterprises. All rights reserved.</small></div>
  `;
  document.head.appendChild(style);
  document.body.appendChild(footer);
})();