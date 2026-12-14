(()=>{
'use strict';
const page=document.body.dataset.page;
if(page!=='payments'&&page!=='quotations')return;
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const db=window.supabase.createClient(window.CKT_SUPABASE_URL,window.CKT_SUPABASE_ANON_KEY);
let projects=[],payments=[],quotes=[],enquiries=[],quoteRequests=[];
function msg(s){const el=$('pageStatus');if(el)el.textContent=s}
function table(rows,heads){return '<div class="tablewrap"><table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'}
function pdf(title,number,lines,filename){
 const lib=window.jspdf&&window.jspdf.jsPDF;
 if(!lib){alert('PDF library load nahi hui. Internet check karke dobara try karein.');return false}
 const doc=new lib({unit:'mm',format:'a4'}), left=18, right=192;
 doc.setFillColor(15,43,70);doc.rect(0,0,210,38,'F');
 doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(19);doc.text('CKT ENTERPRISES',left,16);
 doc.setFont('helvetica','normal');doc.setFontSize(9);doc.text('Solar Solutions & Services',left,23);
 doc.setFontSize(17);doc.setFont('helvetica','bold');doc.text(title, right,16,{align:'right'});
 doc.setFontSize(9);doc.setFont('helvetica','normal');doc.text(number,right,24,{align:'right'});
 doc.setTextColor(30,45,60);let y=52;
 lines.forEach(line=>{
  if(line===null){y+=5;return}
  const label=String(line[0]||''),value=String(line[1]??'');
  if(label==='__heading'){doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(value,left,y);y+=8;return}
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(label,left,y);
  const wrapped=doc.splitTextToSize(value,105);doc.setFont('helvetica','bold');doc.text(wrapped,90,y);
  y+=Math.max(7,wrapped.length*5);
  if(y>265){doc.addPage();y=20}
 });
 doc.setDrawColor(210,220,230);doc.line(left,278,right,278);
 doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(90,100,110);
 doc.text('Thank you for choosing CKT Enterprises.',left,285);
 doc.text('Computer-generated document',right,285,{align:'right'});
 doc.save(filename);return true;
}
function downloadReceipt(p){
 const project=projects.find(x=>String(x.id)===String(p.project_id))||{};
 const receipt=p.receipt_no||('CKT-RCP-'+p.id);
 const total=Number(project.total_cost||0);
 const received=payments.filter(x=>String(x.project_id)===String(p.project_id)&&x.id!==p.id).reduce((a,x)=>a+Number(x.amount||0),0)+Number(p.amount||0);
 const balance=Math.max(0,total-received);
 pdf('PAYMENT RECEIPT',receipt,[
 ['Receipt No.',receipt],['Payment Date',p.payment_date],null,['__heading','CUSTOMER & PROJECT'],
 ['Customer',project.customer_name],['Mobile',project.mobile],['City',project.city||'—'],['Project',project.project_title],
 ['Project Cost',money(total)],null,['__heading','PAYMENT DETAILS'],['Payment Type',String(p.payment_type||'').toUpperCase()],
 ['Amount Received',money(p.amount)],['Payment Method',p.payment_method],['Transaction / UTR',p.transaction_ref||'—'],
 ['Total Received',money(received)],['Balance Due',money(balance)],['Notes',p.notes||'—']
 ],receipt+'.pdf');
}
function downloadQuote(q){
 const no=q.quote_no||('CKT-QTN-'+q.id);
 pdf('PROJECT QUOTATION',no,[
 ['Quotation No.',no],['Quotation Date',q.quote_date],['Valid Until',q.valid_until||'—'],null,['__heading','CUSTOMER DETAILS'],
 ['Customer',q.customer_name],['Mobile',q.mobile],['City',q.city||'—'],null,['__heading','PROJECT DETAILS'],
 ['Project',q.project_title],['System Capacity',q.system_capacity||'—'],['Description',q.description||'—'],
 ['Base Amount',money(q.base_amount)],['Discount',money(q.discount)],['Quotation Total',money(q.total_amount)],null,
 ['__heading','TERMS & CONDITIONS'],['Terms',q.terms||'As discussed. Prices and scope are subject to confirmation.']
 ],no+'.pdf');
}
async function load(){
 const session=await db.auth.getSession();if(!session.data.session)return;
 const p=await db.from('ckt_projects').select('*').order('created_at',{ascending:false});
 if(p.error)throw p.error;projects=p.data||[];
 const pay=await db.from('ckt_payments').select('*').order('payment_date',{ascending:false});
 if(pay.error)throw pay.error;payments=pay.data||[];
 const en=await db.from('ckt_enquiries').select('*').order('created_at',{ascending:false}).limit(1000);
 if(!en.error)enquiries=en.data||[];
 if(page==='quotations'){
  const q=await db.from('ckt_quotations').select('*').order('quote_date',{ascending:false});
  if(q.error)throw q.error;quotes=q.data||[];
  const requests=await db.from('ckt_quote_requests').select('*').order('created_at',{ascending:false}).limit(500);
  if(requests.error)throw requests.error;quoteRequests=requests.data||[];
  renderQuotes();
 }else renderPayments();
}
function projectOptions(){return '<option value="">Select project</option>'+projects.map(p=>'<option value="'+p.id+'">'+esc(p.customer_name)+' · '+esc(p.project_title)+' · '+money(p.total_cost)+'</option>').join('')}
function renderPayments(){
 const receivedBy=id=>payments.filter(p=>String(p.project_id)===String(id)).reduce((a,p)=>a+Number(p.amount||0),0);
 const projectValue=projects.reduce((a,p)=>a+Number(p.total_cost||0),0),totalReceived=payments.reduce((a,p)=>a+Number(p.amount||0),0),outstanding=projects.reduce((a,p)=>a+Math.max(0,Number(p.total_cost||0)-receivedBy(p.id)),0);
 $('pageContent').innerHTML=
 '<div class="grid dashboard-metrics"><div class="metric accent-blue"><span>Total Project Value</span><strong>'+money(projectValue)+'</strong><small>All registered projects</small></div><div class="metric accent-teal"><span>Total Collected</span><strong>'+money(totalReceived)+'</strong><small>'+payments.length+' payment entries</small></div><div class="metric accent-orange"><span>Outstanding Balance</span><strong>'+money(outstanding)+'</strong><small>Remaining customer dues</small></div><div class="metric accent-violet"><span>Registered Projects</span><strong>'+projects.length+'</strong><small>Customer project ledger</small></div></div>'+
 '<section class="card"><h2>Register Customer Project</h2><p class="muted">Create a project once, then record every advance, part or final payment against it.</p>'+
 '<form id="projectForm"><div class="follow-fields"><label>Link website enquiry (optional)<select class="field" id="projectEnquiry"><option value="">Choose enquiry</option>'+enquiries.map(e=>'<option value="'+esc(e.id)+'">'+esc(e.name)+' · '+esc(e.mobile)+'</option>').join('')+'</select></label>'+
 '<label>Customer name<input class="field" id="projectName" required></label><label>Mobile<input class="field" id="projectMobile" required inputmode="tel"></label>'+
 '<label>City<input class="field" id="projectCity"></label><label>Project / Work details<input class="field" id="projectTitle" required placeholder="e.g. 3 kW Rooftop Solar"></label>'+
 '<label>Total project cost (₹)<input class="field" id="projectCost" type="number" min="1" step=".01" required></label></div><button class="btn" type="submit">+ Save Project</button></form></section>'+
 '<section class="card"><h2>Record Advance / Part / Final Payment</h2><form id="paymentForm"><div class="follow-fields">'+
 '<label>Customer Project<select class="field" id="paymentProject" required>'+projectOptions()+'</select></label><label>Payment date<input class="field" id="paymentDate" type="date" value="'+today()+'" required></label>'+
 '<label>Payment type<select class="field" id="paymentType"><option value="advance">Advance</option><option value="part">Part Payment</option><option value="final">Final Payment</option></select></label>'+
 '<label>Amount received (₹)<input class="field" id="paymentAmount" type="number" min=".01" step=".01" required></label>'+
 '<label>Payment method<select class="field" id="paymentMethod"><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank_transfer">Bank Transfer</option><option value="cheque">Cheque</option><option value="card">Card</option></select></label>'+
 '<label>Transaction / UTR ID<input class="field" id="paymentRef" placeholder="UPI reference / cheque no."></label><label>Notes<input class="field" id="paymentNotes" placeholder="Optional note"></label></div>'+
 '<p class="muted" id="paymentBalance">Select a project to view remaining balance.</p><button class="btn" id="savePayment" type="submit">Save Payment & Download Receipt</button></form></section>'+
 '<section class="card"><h2>Project Ledger</h2><div id="projectLedger"></div></section>'+
 '<section class="card"><h2>Payment History & Receipts</h2><div id="paymentHistory"></div></section>';
 $('projectEnquiry').onchange=()=>{const e=enquiries.find(x=>String(x.id)===$('projectEnquiry').value);if(e){$('projectName').value=e.name||'';$('projectMobile').value=e.mobile||'';$('projectCity').value=e.city||'';$('projectTitle').value=e.service||''}};
 const balance=()=>{const p=projects.find(x=>String(x.id)===$('paymentProject').value);if(!p){$('paymentBalance').textContent='Select a project to view remaining balance.';return}const due=Number(p.total_cost)-receivedBy(p.id);$('paymentBalance').textContent='Project cost: '+money(p.total_cost)+' | Received: '+money(receivedBy(p.id))+' | Balance: '+money(due);$('paymentAmount').max=Math.max(0,due)};
 $('paymentProject').onchange=balance;balance();
 $('projectForm').onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{const id=$('projectEnquiry').value;const {error}=await db.from('ckt_projects').insert({enquiry_id:id||null,customer_name:$('projectName').value.trim(),mobile:$('projectMobile').value.trim(),city:$('projectCity').value.trim(),project_title:$('projectTitle').value.trim(),total_cost:Number($('projectCost').value)});if(error)throw error;msg('Project saved successfully.');await load()}catch(error){msg('Project save failed: '+(error.message||'Please try again.'))}finally{b.disabled=false}};
 $('paymentForm').onsubmit=async e=>{e.preventDefault();const pid=$('paymentProject').value,p=projects.find(x=>String(x.id)===pid);if(!p){msg('Please select a project.');return}const amt=Number($('paymentAmount').value),due=Number(p.total_cost)-receivedBy(p.id);if(amt<=0||amt>due+0.001){msg('Payment amount balance se zyada nahi ho sakta. Current balance: '+money(due));return}const b=e.submitter;b.disabled=true;try{const payload={project_id:p.id,payment_date:$('paymentDate').value,payment_type:$('paymentType').value,amount:amt,payment_method:$('paymentMethod').value,transaction_ref:$('paymentRef').value.trim(),notes:$('paymentNotes').value.trim()};const {data,error}=await db.from('ckt_payments').insert(payload).select().single();if(error)throw error;const no='CKT-RCP-'+new Date(payload.payment_date+'T00:00:00').getFullYear()+'-'+String(data.id).padStart(5,'0');const upd=await db.from('ckt_payments').update({receipt_no:no}).eq('id',data.id);data.receipt_no=no;await load();const pdfReady=downloadReceipt(data);msg(upd.error?'Payment saved, but receipt number update failed: '+upd.error.message:(pdfReady?'Payment saved successfully. Receipt PDF downloaded.':'Payment saved successfully, but PDF could not be generated. Use Download PDF in Payment History.'))}catch(error){msg('Payment save failed: '+(error.message||'Please try again.'))}finally{b.disabled=false}};
 const ledger=projects.map(p=>{const due=Math.max(0,Number(p.total_cost)-receivedBy(p.id)),received=receivedBy(p.id),state=due<=0?'Paid':received>0?'Part-paid':'Pending';return '<tr><td><b>'+esc(p.customer_name)+'</b><br>'+esc(p.mobile)+'<br><span class="muted">'+esc(p.city||'')+'</span></td><td>'+esc(p.project_title)+'</td><td>'+money(p.total_cost)+'</td><td>'+money(received)+'</td><td><b>'+money(due)+'</b></td><td><span class="pill">'+state+'</span></td></tr>'}).join('')||'<tr><td colspan="6">No projects registered yet. Add a customer project above to begin the ledger.</td></tr>';
 $('projectLedger').innerHTML=table(ledger,['Customer','Project','Project Cost','Received','Balance','Status']);
 $('paymentHistory').innerHTML=table(payments.map(p=>{const pr=projects.find(x=>String(x.id)===String(p.project_id))||{};return '<tr><td>'+esc(p.receipt_no||('CKT-RCP-'+p.id))+'</td><td>'+esc(p.payment_date)+'</td><td>'+esc(pr.customer_name||'Customer')+'</td><td>'+esc(p.payment_type)+'</td><td>'+money(p.amount)+'</td><td><button class="btn secondary receipt-download" data-id="'+p.id+'">Download PDF</button></td></tr>'}).join('')||'<tr><td colspan="6">No payments recorded yet.</td></tr>',['Receipt No.','Date','Customer','Type','Amount','Receipt']);
 document.querySelectorAll('.receipt-download').forEach(b=>b.onclick=()=>{const p=payments.find(x=>String(x.id)===b.dataset.id);if(p)downloadReceipt(p)});
}
function renderQuotes(){
 $('pageContent').innerHTML=
 '<section class="card"><h2>Website Quotation Requests</h2><p class="muted">Customers who submitted the public website form. Contact them and prepare a confirmed quotation below.</p>'+table(quoteRequests.map(r=>'<tr><td>'+esc(r.request_no||('CKT-REQ-'+new Date(r.created_at).getFullYear()+'-'+String(r.id).padStart(5,'0')))+'<br>'+esc(new Date(r.created_at).toLocaleString('en-IN'))+'</td><td><b>'+esc(r.customer_name)+'</b><br><a href="tel:'+esc(r.mobile)+'">'+esc(r.mobile)+'</a><br>'+esc(r.city)+'</td><td>'+esc(r.property_type)+'<br>'+esc(r.system_capacity)+' · '+esc(r.system_type)+'<br>Estimate: '+money(r.estimated_price)+'<br>Subsidy ref: '+(r.estimated_subsidy==null?'No':money(r.estimated_subsidy))+'</td><td>'+money(r.monthly_bill)+'</td><td>'+esc(r.notes||'—')+'</td><td><select class="field request-status" data-id="'+esc(r.id)+'"><option value="new" '+(r.status==='new'?'selected':'')+'>New</option><option value="contacted" '+(r.status==='contacted'?'selected':'')+'>Contacted</option><option value="quoted" '+(r.status==='quoted'?'selected':'')+'>Quoted</option><option value="closed" '+(r.status==='closed'?'selected':'')+'>Closed</option></select><br><button type="button" class="btn secondary use-request" data-id="'+esc(r.id)+'">Create quotation</button></td></tr>').join('')||'<tr><td colspan="6">No website quotation requests yet.</td></tr>',['Request / Date','Customer / Contact','Requirement','Monthly Bill','Notes','Status / Action'])+'</section>'+
 '<section class="card"><h2>Create Customer Quotation</h2><p class="muted">Save a quotation and download a professional PDF copy for the customer.</p>'+
 '<form id="quoteForm"><div class="follow-fields"><label>Link enquiry (optional)<select class="field" id="quoteEnquiry"><option value="">Choose enquiry</option>'+enquiries.map(e=>'<option value="'+esc(e.id)+'">'+esc(e.name)+' · '+esc(e.mobile)+'</option>').join('')+'</select></label>'+
 '<label>Customer name<input class="field" id="quoteName" required></label><label>Mobile<input class="field" id="quoteMobile" required inputmode="tel"></label><label>City<input class="field" id="quoteCity"></label>'+
 '<label>Project title<input class="field" id="quoteTitle" required placeholder="e.g. 5 kW Rooftop Solar"></label><label>System capacity<input class="field" id="quoteCapacity" placeholder="e.g. 5 kW"></label>'+
 '<label>Quotation date<input class="field" id="quoteDate" type="date" value="'+today()+'" required></label><label>Valid until<input class="field" id="quoteValid" type="date"></label>'+
 '<label>Base amount (₹)<input class="field" id="quoteBase" type="number" min="0" step=".01" required></label><label>Discount (₹)<input class="field" id="quoteDiscount" type="number" min="0" step=".01" value="0"></label>'+
 '<label>Scope / Description<input class="field" id="quoteDescription" placeholder="Panels, inverter, structure, installation etc."></label><label>Terms & conditions<textarea class="field" id="quoteTerms" rows="3">Price subject to site survey and final technical confirmation. Payment schedule to be mutually agreed.</textarea></label></div>'+
 '<p class="muted" id="quoteTotal">Quotation total: ₹0.00</p><button class="btn" type="submit">Save Quotation & Download PDF</button></form></section>'+
 '<section class="card"><h2>Saved Quotations</h2><div id="quoteHistory"></div></section>';
 $('quoteEnquiry').onchange=()=>{const e=enquiries.find(x=>String(x.id)===$('quoteEnquiry').value);if(e){$('quoteName').value=e.name||'';$('quoteMobile').value=e.mobile||'';$('quoteCity').value=e.city||'';$('quoteTitle').value=e.service||''}};
 document.querySelectorAll('.request-status').forEach(el=>el.onchange=async()=>{const previous=el.dataset.previous||'new';el.disabled=true;try{const {error}=await db.from('ckt_quote_requests').update({status:el.value}).eq('id',el.dataset.id);if(error)throw error;el.dataset.previous=el.value;msg('Quotation request status updated.')}catch(error){el.value=previous;msg('Request status update failed: '+(error.message||'Please try again.'))}finally{el.disabled=false}});
 document.querySelectorAll('.use-request').forEach(btn=>btn.onclick=()=>{const r=quoteRequests.find(x=>String(x.id)===btn.dataset.id);if(!r)return;$('quoteName').value=r.customer_name||'';$('quoteMobile').value=r.mobile||'';$('quoteCity').value=r.city||'';$('quoteTitle').value=(r.system_capacity||'Solar')+' Rooftop Solar';$('quoteCapacity').value=r.system_capacity||'';$('quoteDescription').value=[r.property_type,r.system_type,r.notes].filter(Boolean).join(' | ');if(r.estimated_price!=null)$('quoteBase').value=Number(r.estimated_price);$('quoteDiscount').value=0;total();$('quoteForm').scrollIntoView({behavior:'smooth',block:'start'});msg('Customer request details added to quotation form. Confirm the final scope and price before saving.')});
 const total=()=>{const n=Math.max(0,Number($('quoteBase').value||0)-Number($('quoteDiscount').value||0));$('quoteTotal').textContent='Quotation total: '+money(n);return n};
 $('quoteBase').oninput=total;$('quoteDiscount').oninput=total;total();
 $('quoteForm').onsubmit=async e=>{e.preventDefault();const base=Number($('quoteBase').value),discount=Number($('quoteDiscount').value||0),sum=base-discount;if(sum<=0||discount>base){msg('Discount must be less than the base amount.');return}const b=e.submitter;b.disabled=true;try{const payload={enquiry_id:$('quoteEnquiry').value||null,customer_name:$('quoteName').value.trim(),mobile:$('quoteMobile').value.trim(),city:$('quoteCity').value.trim(),project_title:$('quoteTitle').value.trim(),system_capacity:$('quoteCapacity').value.trim(),quote_date:$('quoteDate').value,valid_until:$('quoteValid').value||null,description:$('quoteDescription').value.trim(),base_amount:base,discount:discount,total_amount:sum,terms:$('quoteTerms').value.trim()};const {data,error}=await db.from('ckt_quotations').insert(payload).select().single();if(error)throw error;const no='CKT-QTN-'+new Date(payload.quote_date+'T00:00:00').getFullYear()+'-'+String(data.id).padStart(5,'0');const upd=await db.from('ckt_quotations').update({quote_no:no}).eq('id',data.id);data.quote_no=no;await load();const pdfReady=downloadQuote(data);msg(upd.error?'Quotation saved, but quotation number update failed: '+upd.error.message:(pdfReady?'Quotation saved successfully. PDF downloaded.':'Quotation saved successfully, but PDF could not be generated. Use Download PDF in Saved Quotations.'))}catch(error){msg('Quotation save failed: '+(error.message||'Please try again.'))}finally{b.disabled=false}};
 $('quoteHistory').innerHTML=table(quotes.map(q=>'<tr><td>'+esc(q.quote_no||('CKT-QTN-'+q.id))+'</td><td>'+esc(q.quote_date)+'</td><td>'+esc(q.customer_name)+'</td><td>'+esc(q.project_title)+'</td><td>'+money(q.total_amount)+'</td><td><button class="btn secondary quote-download" data-id="'+q.id+'">Download PDF</button></td></tr>').join('')||'<tr><td colspan="6">No quotations created yet.</td></tr>',['Quote No.','Date','Customer','Project','Total','PDF']);
 document.querySelectorAll('.quote-download').forEach(b=>b.onclick=()=>{const q=quotes.find(x=>String(x.id)===b.dataset.id);if(q)downloadQuote(q)});
}
let started=false;
const watch=setInterval(async()=>{if(started)return;const el=$('pageContent');if(!el||!el.textContent.includes('Database setup pending'))return;const {data}=await db.auth.getSession();if(!data.session)return;started=true;clearInterval(watch);try{msg('Loading CKT '+(page==='payments'?'payment':'quotation')+' records…');await load()}catch(e){msg('Could not load module: '+e.message);started=false}},400);
})();