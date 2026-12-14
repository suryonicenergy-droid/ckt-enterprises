// CKT Enterprises — navigation, accessible reveal effects and WhatsApp enquiries
(() => {
  // Only enable hidden-before-reveal animations after this script has loaded.
  document.documentElement.classList.add('js-ready');
  const cktDb = window.supabase && window.CKT_SUPABASE_URL && window.CKT_SUPABASE_ANON_KEY
    ? window.supabase.createClient(window.CKT_SUPABASE_URL, window.CKT_SUPABASE_ANON_KEY)
    : null;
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

  
  // Customer feedback form: save reviews privately for admin approval.
  const cktReviewForm = document.getElementById('cktReviewForm');
  if (cktReviewForm) {
    cktReviewForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (!cktReviewForm.reportValidity()) return;
      const data = new FormData(cktReviewForm);
      const value = key => String(data.get(key) || '').trim();
      const reviewStatus = document.getElementById('cktReviewStatus');
      if (!cktDb) {
        if (reviewStatus) reviewStatus.textContent = 'Review service is temporarily unavailable. Please contact us.';
        return;
      }
      if (reviewStatus) reviewStatus.textContent = 'Submitting your review…';
      const { error } = await cktDb.from('ckt_reviews').insert({
        reviewer_name: value('reviewerName'),
        reviewer_city: value('reviewerCity'),
        rating: Number(value('reviewRating')),
        review_text: value('reviewText'),
        status: 'pending'
      });
      if (error) {
        if (reviewStatus) reviewStatus.textContent = 'Could not save your review. Please try again.';
        return;
      }
      if (reviewStatus) reviewStatus.textContent = 'Thank you! Your review has been submitted for approval.';
      cktReviewForm.reset();
    });
  }


  const form = document.getElementById('enquiryForm');
  const status = document.getElementById('formStatus');
  if (form) {
    const money = value => value == null ? 'Price on request' : '₹' + Number(value).toLocaleString('en-IN');
    const categoryNames = {ongrid_dcr:'On-grid DCR',ongrid_nondcr:'On-grid non-DCR',hybrid_dcr:'Off-grid / Hybrid DCR',hybrid_nondcr:'Off-grid / Hybrid non-DCR'};
    let catalogue = [];
    const loadEnquiryPrices = async () => {
      if (!cktDb) return;
      const {data,error}=await cktDb.from('ckt_solar_prices').select('category,capacity_kw,solar_price,subsidy_amount').eq('active',true);
      if (!error) catalogue=data||[];
    };
    const priceLoad = loadEnquiryPrices();
    const buildEnquiryPdf = async () => {
      await priceLoad;
      if (!form.reportValidity()) return false;
      const Pdf=window.jspdf&&window.jspdf.jsPDF;
      if(!Pdf){if(status)status.textContent='PDF tool is loading. Please try again in a moment.';return false;}
      const value=id=>String(document.getElementById(id)?.value||'').trim();
      const kw=parseInt(value('enquiryCapacity'),10),cat=value('enquirySystem');
      const item=catalogue.find(p=>p.category===cat&&p.capacity_kw===kw);
      const ref='CKT-ENQ-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+Math.floor(1000+Math.random()*9000);
      const doc=new Pdf({orientation:'portrait',unit:'mm',format:'a4'});
      const navy=[13,42,67],gold=[211,160,72],ink=[37,55,70],muted=[102,119,132];
      doc.setFillColor(...navy);doc.rect(0,0,210,43,'F');doc.setFillColor(...gold);doc.rect(0,42,210,1.5,'F');
      doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(22);doc.text('CKT ENTERPRISES',17,18);
      doc.setFontSize(9);doc.setFont('helvetica','normal');doc.text('SOLAR SOLUTIONS  |  AURANGABAD, BIHAR',17,27);
      doc.setFontSize(15);doc.setFont('helvetica','bold');doc.text('PRELIMINARY QUOTATION',17,37);
      doc.setTextColor(...ink);doc.setFontSize(9);doc.setFont('helvetica','normal');
      doc.text('Reference: '+ref,17,55);doc.text('Date: '+new Date().toLocaleDateString('en-IN'),145,55);
      let y=68;const section=(title)=>{doc.setFillColor(240,245,248);doc.roundedRect(16,y-5,178,9,2,2,'F');doc.setFont('helvetica','bold');doc.setFontSize(10);doc.setTextColor(...navy);doc.text(title,20,y+1);y+=13;};
      const row=(label,val)=>{doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(...muted);doc.text(label,20,y);doc.setFont('helvetica','bold');doc.setTextColor(...ink);const lines=doc.splitTextToSize(String(val||'—'),100);doc.text(lines,82,y);y+=Math.max(8,lines.length*5);};
      section('CUSTOMER DETAILS');row('Customer name',value('name'));row('Mobile number',value('phone'));row('City / District',value('city'));row('Property type',value('property'));row('Service requested',value('service'));
      y+=3;section('SOLAR REQUIREMENT');row('System capacity',value('enquiryCapacity')||'To be assessed');row('System category',categoryNames[cat]||'To be discussed');row('Indicative system price',item?money(item.solar_price):'Price on request / site assessment required');row('Subsidy reference',item?(item.subsidy_amount==null?'Not applicable / not listed':money(item.subsidy_amount)):'Eligibility and amount to be verified');row('Customer requirement',value('message')||'Not provided');
      y+=5;doc.setFillColor(255,248,235);doc.roundedRect(16,y,178,39,3,3,'F');doc.setTextColor(128,91,35);doc.setFont('helvetica','bold');doc.setFontSize(9);doc.text('IMPORTANT COMMERCIAL TERMS',21,y+8);
      doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(...ink);
      const terms='This is a preliminary estimate/request summary, not a final binding quotation. Final price, equipment make/model, structure, wiring, taxes, installation scope, delivery and subsidy eligibility will be confirmed after technical discussion and site survey. Subsidy is subject to current government rules and approval. Payment schedule and advance amount will be stated in the final quotation.';
      doc.text(doc.splitTextToSize(terms,166),21,y+15);
      doc.setFillColor(...navy);doc.rect(0,270,210,27,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(9);doc.text('CKT ENTERPRISES',17,280);
      doc.setFont('helvetica','normal');doc.setFontSize(8);doc.text('Near Yadav College, Sahpur Road, Aurangabad, Bihar',17,286);doc.text('Call / WhatsApp: +91 95558 66196  |  helpdesk@gmail.com',17,291);
      doc.save(ref+'.pdf');return true;
    };
    const pdfButton=document.getElementById('downloadEnquiryPdf');
    if(pdfButton)pdfButton.addEventListener('click',async()=>{if(await buildEnquiryPdf()&&status)status.textContent='Your preliminary quotation PDF has been downloaded.';});
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const clean = key => String(data.get(key) || '').trim();
      if (!cktDb) {
        if (status) status.textContent = 'Enquiry service is temporarily unavailable. Please contact us directly.';
        return;
      }
      if (status) status.textContent = 'Saving your enquiry…';
      const capacityText=clean('capacity')||'Not specified';
      const systemText=categoryNames[clean('system')]||'Not specified';
      const enquiryMessage=[clean('message'), 'Solar capacity: '+capacityText, 'System category: '+systemText].filter(Boolean).join(' | ');
      const { error } = await cktDb.from('ckt_enquiries').insert({
        name: clean('name'), mobile: clean('phone'), city: clean('city'),
        property_type: clean('property'), service: clean('service'),
        message: enquiryMessage, status: 'new'
      });
      if (error) {
        if (status) status.textContent = 'Could not save your enquiry. Please try again or contact us directly.';
        return;
      }
      const pdfReady = await buildEnquiryPdf();
      if (status) status.textContent = pdfReady
        ? 'Enquiry saved successfully. Your preliminary quotation PDF has been downloaded. Our team will contact you soon.'
        : 'Enquiry saved successfully, but the PDF could not be generated. Please use Download Preliminary Quotation PDF to try again. Our team will contact you soon.';
      form.reset();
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
      if(wa) wa.href='https://api.whatsapp.com/send?phone=919555866196&text='+encodeURIComponent('Hello CKT Enterprises, please help me with this solar estimate. Monthly bill: '+money(bill)+'. Rate: '+rate+' per unit. Suggested capacity: '+capacity+' kW. Estimated generation: '+Math.round(generation)+' units/month. Estimated savings: '+money(savings)+'/month. Indicative subsidy: '+money(subsidy)+'. Please contact me.');
    });
  });


  // Solar-loan EMI calculator: standard reducing-balance formula using the lender-quoted rate.
  document.querySelectorAll('.emi-calculator').forEach(form => {
    const panel=form.closest('.emi-panel');
    const money=value=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
    const put=(selector,value)=>{const el=panel.querySelector(selector);if(el)el.textContent=value;};
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const amount=Number(form.elements.loanAmount.value);
      const months=Number(form.elements.loanTenure.value);
      const annualRate=Number(form.elements.annualRate.value);
      const error=panel.querySelector('.emi-error');
      if(!Number.isFinite(amount)||amount<1000||amount>10000000){
        if(error)error.textContent='Please enter a loan amount between ₹1,000 and ₹1 crore.';
        return;
      }
      if(!Number.isFinite(months)||months<1||!Number.isFinite(annualRate)||annualRate<0||annualRate>40){
        if(error)error.textContent='Enter a valid tenure and the annual interest rate quoted by your lender (0% to 40%).';
        return;
      }
      if(error)error.textContent='';
      const monthlyRate=annualRate/1200;
      const factor=Math.pow(1+monthlyRate,months);
      const emi=monthlyRate===0?amount/months:amount*monthlyRate*factor/(factor-1);
      const total=emi*months;
      const interest=Math.max(0,total-amount);
      put('.emi-monthly',money(emi)+'/month');
      put('.emi-rate-applied', 'Entered bank rate: '+annualRate.toFixed(2)+'% p.a. · '+months+' months');
      put('.emi-interest',money(interest));
      put('.emi-total',money(total));
      put('.emi-summary','Estimated reducing-balance repayment for '+money(amount)+' over '+months+' months. Actual bank schedules may vary due to rounding, fees, insurance or rate changes.');
      const link=panel.querySelector('.emi-whatsapp');
      if(link)link.href='https://api.whatsapp.com/send?phone=919555866196&text='+encodeURIComponent('Hello CKT Enterprises, I want details about solar loan options. Loan amount: '+money(amount)+'. Tenure: '+months+' months. Bank-quoted annual interest: '+annualRate.toFixed(2)+'% p.a. Estimated reducing-balance EMI: '+money(emi)+'/month. Please confirm lender eligibility and final terms.');
    });
  });

})();

  // Slow solar ambience: a soft moving sun, solar-panel motif and low-opacity colour particles on every page.
  (() => {
    // Keep the subtle ambience visible even when the device requests reduced motion.
    if (document.getElementById('ckt-particles')) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'ckt-particles';
    canvas.className = 'ckt-particles';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) { canvas.remove(); return; }

    let width=0,height=0,particles=[],frame=0,dpr=1,start=0;
    const countForScreen=()=>Math.min(34,Math.max(16,Math.round(window.innerWidth/36)));
    const resize=()=>{
      width=window.innerWidth;height=window.innerHeight;
      dpr=Math.min(window.devicePixelRatio||1,1.35);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      canvas.style.width=width+'px';canvas.style.height=height+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      particles=Array.from({length:countForScreen()},()=>({
        x:Math.random()*width,y:Math.random()*height,
        r:.65+Math.random()*1.15,
        vx:(Math.random()-.5)*.10,vy:-.22-Math.random()*.20,
        phase:Math.random()*Math.PI*2,
        hue:[42,190,205,265,330][Math.floor(Math.random()*5)]
      }));
    };
    const drawSun=(time)=>{
      const travel=(time*.024)%(width+260);
      const sx=width+100-travel, sy=Math.max(82,height*.19)+Math.sin(time*.00018)*13;
      const radius=Math.min(33,Math.max(23,width*.035));
      ctx.save();
      ctx.translate(sx,sy);
      ctx.rotate(time*.000035);
      for(let i=0;i<12;i++){
        ctx.rotate(Math.PI/6);
        ctx.beginPath();ctx.moveTo(0,-radius-8);ctx.lineTo(0,-radius-15);
        ctx.strokeStyle='rgba(245,190,91,.12)';ctx.lineWidth=1.4;ctx.stroke();
      }
      const glow=ctx.createRadialGradient(0,0,2,0,0,radius*2.5);
      glow.addColorStop(0,'rgba(255,202,104,.15)');
      glow.addColorStop(.55,'rgba(255,190,83,.055)');
      glow.addColorStop(1,'rgba(255,190,83,0)');
      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,radius*2.5,0,Math.PI*2);ctx.fill();
      const core=ctx.createRadialGradient(-radius*.3,-radius*.35,2,0,0,radius);
      core.addColorStop(0,'rgba(255,229,166,.23)');core.addColorStop(1,'rgba(242,174,66,.13)');
      ctx.fillStyle=core;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
      ctx.restore();
    };
    const drawPanel=(time)=>{
      const x=width*.075+Math.sin(time*.00016)*9,y=height*.76+Math.cos(time*.00013)*7;
      ctx.save();ctx.translate(x,y);ctx.rotate(-.10);
      ctx.fillStyle='rgba(76,157,190,.055)';ctx.strokeStyle='rgba(76,157,190,.14)';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(54,-5);ctx.lineTo(65,25);ctx.lineTo(10,30);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(18,-2);ctx.lineTo(27,28);ctx.moveTo(37,-3);ctx.lineTo(45,27);ctx.moveTo(4,14);ctx.lineTo(60,10);ctx.stroke();
      ctx.restore();
    };
    const draw=(time)=>{
      if(!start)start=time;
      ctx.clearRect(0,0,width,height);
      drawSun(time-start);drawPanel(time-start);
      for(let i=0;i<particles.length;i++){
        const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.phase+=.006;
        if(p.y<-8){p.y=height+8;p.x=Math.random()*width;}
        if(p.x<-8)p.x=width+8;if(p.x>width+8)p.x=-8;
        const alpha=.18+(Math.sin(p.phase)+1)*.10;
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle='hsla('+p.hue+',68%,68%,'+alpha+')';ctx.fill();
        for(let j=i+1;j<particles.length;j++){
          const q=particles[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.sqrt(dx*dx+dy*dy);
          if(d<92){
            ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
            ctx.strokeStyle='rgba(122,174,196,'+((1-d/92)*.035)+')';
            ctx.lineWidth=.55;ctx.stroke();
          }
        }
      }
      frame=window.requestAnimationFrame(draw);
    };
    const pause=()=>{
      if(document.hidden){window.cancelAnimationFrame(frame);frame=0;}
      else if(!frame)frame=window.requestAnimationFrame(draw);
    };
    resize();frame=window.requestAnimationFrame(draw);
    window.addEventListener('resize',resize,{passive:true});
    document.addEventListener('visibilitychange',pause);
  })();
