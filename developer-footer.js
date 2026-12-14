(() => {
  if (document.querySelector(".ckt-developer-footer")) return;
  const style = document.createElement("style");
  style.textContent = `
    .ckt-developer-footer{width:100%;box-sizing:border-box;margin-top:36px;padding:22px 16px;text-align:center;color:#e8edf5;background:linear-gradient(135deg,#101b2b 0%,#172b3b 55%,#102b2b 100%);border-top:1px solid rgba(196,160,91,.55);font-family:inherit}
    .ckt-developer-footer .ckt-dev-label{display:block;color:#aebdca;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:7px}
    .ckt-developer-footer strong{display:block;color:#e8c77e;font-size:18px;letter-spacing:.4px;font-weight:750}
    .ckt-developer-footer .ckt-dev-role{display:block;color:#c4d0d9;font-size:12px;margin-top:5px}
    .ckt-developer-footer a{display:inline-flex;align-items:center;gap:7px;margin-top:12px;padding:8px 14px;border:1px solid rgba(232,199,126,.5);border-radius:999px;color:#f5d995;text-decoration:none;font-size:13px;font-weight:650;transition:background .2s ease,transform .2s ease}
    .ckt-developer-footer a:hover{background:rgba(232,199,126,.13);transform:translateY(-2px)}
    .ckt-developer-footer .ckt-dev-copy{display:block;color:#8293a2;font-size:10px;margin-top:13px}
    @media(max-width:600px){.ckt-developer-footer{padding:20px 12px;margin-top:26px}.ckt-developer-footer strong{font-size:17px}}
  `;
  const footer = document.createElement("footer");
  footer.className = "ckt-developer-footer";
  footer.innerHTML = '<span class="ckt-dev-label">Website Designed &amp; Developed by</span><strong>Pannu Rajput</strong><span class="ckt-dev-role">Professional Web Developer · Website Design &amp; Development</span><a href="https://www.instagram.com/pannu___rajput?cnvx=OXM4bWx2bHh0OW9x" target="_blank" rel="noopener noreferrer" aria-label="Follow Pannu Rajput on Instagram"><span aria-hidden="true">◎</span> Instagram · @pannu___rajput</a><span class="ckt-dev-copy">Creative digital solutions &amp; modern web experiences</span>';
  document.head.appendChild(style);
  document.body.appendChild(footer);
})();