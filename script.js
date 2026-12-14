// CKT Enterprises — navigation, accessible reveal effects and WhatsApp enquiries
(() => {
  // Only enable hidden-before-reveal animations after this script has loaded.
  document.documentElement.classList.add('js-ready');
  const menuButton = document.getElementById('menuBtn');
  const nav = document.getElementById('navLinks');

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
      menuButton.innerHTML = isOpen ? '<span></span><span></span><span></span>' : '<span></span><span></span><span></span>';
      menuButton.classList.toggle('is-open', isOpen);
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
        menuButton.classList.remove('is-open');
      });
    });

    document.addEventListener('click', event => {
      if (!nav.contains(event.target) && !menuButton.contains(event.target)) {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.classList.remove('is-open');
      }
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Reveal sections as they enter the viewport; content remains visible without this API.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  const form = document.getElementById('enquiryForm');
  const status = document.getElementById('formStatus');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const clean = key => String(data.get(key) || '').trim();
      const message = [
        'Hello CKT Enterprises, I would like to enquire about solar solutions.',
        '',
        'Name: ' + clean('name'),
        'Mobile: ' + clean('phone'),
        'City/District: ' + clean('city'),
        'Property type: ' + clean('property'),
        'Interested service: ' + clean('service'),
        'Requirement: ' + (clean('message') || 'Not specified'),
        '',
        'Please contact me.'
      ].join('\n');

      const whatsappUrl = 'https://api.whatsapp.com/send?phone=919555866196?text=' + encodeURIComponent(message);
      if (status) status.textContent = 'Opening WhatsApp. Please review your details and press Send.';
      const opened = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      if (!opened) window.location.href = whatsappUrl;
    });
  }

  // Solar calculator: indicative estimate for each calculator instance.
  document.querySelectorAll('.solar-calculator').forEach(form => {
    const results = form.parentElement.querySelector('.calc-results');
    if (!results) return;
    const money = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
    const setText = (selector,value) => { const node=results.querySelector(selector); if(node) node.textContent=value; };
    form.addEventListener('submit', event => {
      event.preventDefault();
      const bill = Number(form.elements.bill.value);
      const rate = Number(form.elements.rate.value);
      const selected = form.elements.capacity.value;
      const type = form.elements.customerType.value;
      const error = form.querySelector('.calc-error');
      if (!Number.isFinite(bill) || bill <= 0 || !Number.isFinite(rate) || rate <= 0 || rate > 50) {
        if(error) error.textContent='Please enter a valid bill and electricity rate.';
        return;
      }
      if(error) error.textContent='';
      const monthlyUnits = bill / rate;
      const capacity = selected === 'auto' ? Math.min(10,Math.max(1,Math.ceil(monthlyUnits/120))) : Number(selected);
      const generation = capacity * 120;
      const savings = Math.min(monthlyUnits,generation) * rate;
      const subsidy = type === 'residential' ? (capacity===1?40000:capacity===2?80000:98000) : 0;
      setText('.calc-capacity',capacity+' kW recommended');
      setText('.calc-generation',Math.round(generation).toLocaleString('en-IN')+' units');
      setText('.calc-savings',money(savings)+'/month');
      setText('.calc-subsidy',money(subsidy));
      setText('.calc-category',type==='residential'?'Residential (indicative)':'Not applicable');
      const summary = results.querySelector('.calc-summary');
      if(summary) summary.textContent='Estimated usage: '+Math.round(monthlyUnits).toLocaleString('en-IN')+' units/month. Actual system sizing, generation, savings and subsidy depend on site survey, DISCOM rules and government approval.';
      const wa=results.querySelector('.calc-whatsapp');
      if(wa) wa.href='https://api.whatsapp.com/send?phone=919555866196?text='+encodeURIComponent('Hello CKT Enterprises, please help me with this solar estimate. Monthly bill: '+money(bill)+'. Rate: '+rate+' per unit. Suggested capacity: '+capacity+' kW. Estimated generation: '+Math.round(generation)+' units/month. Estimated savings: '+money(savings)+'/month. Indicative subsidy: '+money(subsidy)+'. Please contact me.');
    });
  });


  // Indicative solar-loan EMI calculator using flat interest and provisional rate slabs.
  document.querySelectorAll('.emi-calculator').forEach(form => {
    const panel=form.closest('.emi-panel');
    const money=value=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
    const put=(selector,value)=>{const el=panel.querySelector(selector);if(el)el.textContent=value;};
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const amount=Number(form.elements.loanAmount.value);
      const months=Number(form.elements.loanTenure.value);
      const error=panel.querySelector('.emi-error');
      if(!Number.isFinite(amount)||amount<1000||amount>10000000||!Number.isFinite(months)||months<1){
        if(error)error.textContent='Please enter a loan amount between ₹1,000 and ₹1 crore.';
        return;
      }
      if(error)error.textContent='';
      const annualRate=amount<=200000?5.75:7.65;
      const interest=amount*(annualRate/100)*(months/12);
      const total=amount+interest;
      const emi=total/months;
      put('.emi-monthly',money(emi)+'/month');
      put('.emi-rate-applied', 'Assumed interest rate: '+annualRate.toFixed(2)+'% p.a. · '+months+' months');
      put('.emi-interest',money(interest));
      put('.emi-total',money(total));
      put('.emi-summary','Loan amount '+money(amount)+' over '+months+' months. EMI is calculated using flat interest on the original loan amount; actual bank charges may change the amount.');
      const link=panel.querySelector('.emi-whatsapp');
      if(link)link.href='https://api.whatsapp.com/send?phone=919555866196?text='+encodeURIComponent('Hello CKT Enterprises, I want details about solar loan options. Loan amount: '+money(amount)+'. Tenure: '+months+' months. Indicative assumed rate: '+annualRate.toFixed(2)+'% p.a. Estimated flat-rate EMI: '+money(emi)+'/month. Please confirm actual bank interest rate and eligibility.');
    });
  });

})();