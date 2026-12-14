(()=>{'use strict';
const $=id=>document.getElementById(id),money=n=>n==null?'Price on request':'₹'+Number(n).toLocaleString('en-IN');
const names={ongrid_dcr:'On-grid DCR (Subsidy)',ongrid_nondcr:'On-grid non-DCR (No subsidy)',hybrid_dcr:'Off-grid / Hybrid DCR (Subsidy)',hybrid_nondcr:'Off-grid / Hybrid non-DCR (No subsidy)'};
let prices=[],lastSavedRequest=null;
async function loadPrices(){try{const db=window.supabase.createClient(window.CKT_SUPABASE_URL,window.CKT_SUPABASE_ANON_KEY);const q=await db.from('ckt_solar_prices').select('category,capacity_kw,solar_price,subsidy_amount,notes').eq('active',true);if(!q.error)prices=q.data||[]}catch(e){}updateEstimate()}
function estimate(){const kw=parseInt($('capacity').value,10),cat=$('systemType').value;return prices.find(x=>x.category===cat&&x.capacity_kw===kw)||null}
function updateEstimate(){const x=estimate();$('priceEstimate').textContent=x?'Indicative solar price: '+money(x.solar_price)+' | Subsidy shown in CKT price sheet: '+(x.subsidy_amount==null?'No':money(x.subsidy_amount))+(x.notes?' | '+x.notes:''):'Select a capacity from 1–10 kW to view the indicative price. For larger or custom systems, request a site-specific quotation.'}
function makePdf(data,no){const lib=window.jspdf&&window.jspdf.jsPDF;if(!lib){return false}const d=new lib({unit:'mm',format:'a4'});d.setFillColor(15,43,70);d.rect(0,0,210,40,'F');d.setTextColor(255,255,255);d.setFont('helvetica','bold');d.setFontSize(20);d.text('CKT ENTERPRISES',18,17);d.setFontSize(12);d.text('SOLAR QUOTATION REQUEST',18,29);d.setTextColor(30,45,60);d.setFont('helvetica','normal');d.setFontSize(10);let y=55;const rows=[['Request reference',no],['Date',new Date().toLocaleDateString('en-IN')],['Customer name',data.customer_name],['Mobile',data.mobile],['City / District',data.city],['Property type',data.property_type],['Required capacity',data.system_capacity],['System category',names[data.system_category]],['Indicative solar price',money(data.estimated_price)],['Subsidy shown in price sheet',data.estimated_subsidy==null?'No':money(data.estimated_subsidy)],['Monthly electricity bill','₹'+Number(data.monthly_bill||0).toLocaleString('en-IN')],['Additional requirements',data.notes||'Not provided']];rows.forEach(([a,b])=>{d.setFont('helvetica','normal');d.text(a,18,y);const lines=d.splitTextToSize(String(b??'—'),100);d.setFont('helvetica','bold');d.text(lines,85,y);y+=Math.max(8,lines.length*5)});y+=6;d.setFillColor(245,248,251);d.roundedRect(18,y,174,47,3,3,'F');d.setFont('helvetica','bold');d.setFontSize(10);d.text('IMPORTANT — PRELIMINARY ESTIMATE ONLY',23,y+9);d.setFont('helvetica','normal');d.setFontSize(9);d.text(d.splitTextToSize('This is not a final quotation or subsidy approval. Final price, equipment, system design, subsidy eligibility, installation scope and applicable brand charges will be confirmed by CKT Enterprises after discussion and site assessment. Subsidy is subject to applicable scheme rules and approval.',165),23,y+17);d.setFontSize(8);d.setTextColor(90,100,110);d.text('Thank you for contacting CKT Enterprises.',18,282);d.save(no+'.pdf');return true}
$('capacity').addEventListener('change',updateEstimate);$('systemType').addEventListener('change',updateEstimate);
document.addEventListener('DOMContentLoaded',loadPrices);
const retryPdf=$('retryRequestPdf');
if(retryPdf){retryPdf.addEventListener('click',()=>{if(!lastSavedRequest)return;const ok=makePdf(lastSavedRequest.data,lastSavedRequest.no);$('quoteStatus').textContent=ok?'Your request PDF has been downloaded.':'PDF tool is unavailable. Please check your internet connection and try again.';});}
$('publicQuoteForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const btn=$('submitQuote'),mobile=$('mobile').value.replace(/\\D/g,'');
 if(mobile.length<10||mobile.length>13){$('quoteStatus').textContent='Please enter a valid mobile number.';return}
 if(!window.supabase||!window.CKT_SUPABASE_URL||!window.CKT_SUPABASE_ANON_KEY){$('quoteStatus').textContent='Form is temporarily unavailable. Please contact our team.';return}
 btn.disabled=true;$('quoteStatus').textContent='Submitting your request…';
 const x=estimate();
 const data={customer_name:$('customerName').value.trim(),mobile,city:$('city').value.trim(),property_type:$('propertyType').value,system_capacity:$('capacity').value,system_type:names[$('systemType').value],system_category:$('systemType').value,estimated_price:x?.solar_price??null,estimated_subsidy:x?.subsidy_amount??null,monthly_bill:Number($('monthlyBill').value||0),notes:$('notes').value.trim()};
 const no='CKT-REQ-'+new Date().toISOString().replace(/[-:TZ.]/g,'').slice(0,14)+'-'+Math.floor(1000+Math.random()*9000);
 data.request_no=no;
 try{
  const db=window.supabase.createClient(window.CKT_SUPABASE_URL,window.CKT_SUPABASE_ANON_KEY);
  const {error}=await db.from('ckt_quote_requests').insert(data);
  if(error){$('quoteStatus').textContent='Request could not be saved. Please try again or call +91 95558 66196. Error: '+error.message;return}
  lastSavedRequest={data:{...data},no};
  if(retryPdf)retryPdf.hidden=false;
  const pdfOk=makePdf(data,no);
  $('quoteStatus').textContent=pdfOk?'Request submitted successfully. Your PDF has been downloaded. Our team will contact you.':'Request submitted successfully and saved. PDF could not be generated right now; use “Download PDF again” below. Our team will contact you.';
  $('publicQuoteForm').reset();$('monthlyBill').value='0';updateEstimate();
 }catch(err){
  $('quoteStatus').textContent='A connection error occurred. Please try again. '+(err?.message||'');
 }finally{btn.disabled=false}
});
})();
