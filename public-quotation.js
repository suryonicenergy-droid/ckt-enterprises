(()=>{'use strict';
const $=id=>document.getElementById(id);
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
function makePdf(data,no){
 const lib=window.jspdf&&window.jspdf.jsPDF;if(!lib){alert('PDF library load nahi hui. Internet check karke dobara try karein.');return}
 const d=new lib({unit:'mm',format:'a4'});d.setFillColor(15,43,70);d.rect(0,0,210,40,'F');d.setTextColor(255,255,255);d.setFont('helvetica','bold');d.setFontSize(20);d.text('CKT ENTERPRISES',18,17);d.setFontSize(12);d.text('SOLAR QUOTATION REQUEST',18,29);
 d.setTextColor(30,45,60);d.setFont('helvetica','normal');d.setFontSize(10);let y=55;
 const rows=[['Request reference',no],['Date',new Date().toLocaleDateString('en-IN')],['Customer name',data.customer_name],['Mobile',data.mobile],['City / District',data.city],['Property type',data.property_type],['Required capacity',data.system_capacity],['System type',data.system_type],['Monthly electricity bill',money(data.monthly_bill)],['Additional requirements',data.notes||'Not provided']];
 rows.forEach(([a,b])=>{d.setFont('helvetica','normal');d.text(a,18,y);const lines=d.splitTextToSize(String(b),100);d.setFont('helvetica','bold');d.text(lines,85,y);y+=Math.max(8,lines.length*5)});
 y+=8;d.setFillColor(245,248,251);d.roundedRect(18,y,174,43,3,3,'F');d.setFont('helvetica','bold');d.setFontSize(10);d.text('IMPORTANT — PRELIMINARY REQUEST SUMMARY',23,y+9);d.setFont('helvetica','normal');d.setFontSize(9);d.text(d.splitTextToSize('This document is not a final quotation or price commitment. CKT Enterprises will confirm technical specifications, system design, applicable subsidy eligibility, final price and installation scope after contacting the customer and assessing the site.',165),23,y+17);
 d.setFontSize(8);d.setTextColor(90,100,110);d.text('Thank you for contacting CKT Enterprises.',18,282);d.save(no+'.pdf');
}
$('publicQuoteForm').addEventListener('submit',async e=>{e.preventDefault();const btn=$('submitQuote');const mobile=$('mobile').value.replace(/\D/g,'');if(mobile.length<10||mobile.length>13){$('quoteStatus').textContent='Please enter a valid mobile number.';return}
 if(!window.supabase||!window.CKT_SUPABASE_URL||!window.CKT_SUPABASE_ANON_KEY){$('quoteStatus').textContent='Form is temporarily unavailable. Please contact our team.';return}
 btn.disabled=true;$('quoteStatus').textContent='Submitting your request…';
 const data={customer_name:$('customerName').value.trim(),mobile,city:$('city').value.trim(),property_type:$('propertyType').value,system_capacity:$('capacity').value,system_type:$('systemType').value,monthly_bill:Number($('monthlyBill').value||0),notes:$('notes').value.trim()};
 const db=window.supabase.createClient(window.CKT_SUPABASE_URL,window.CKT_SUPABASE_ANON_KEY);
 const {data:row,error}=await db.from('ckt_quote_requests').insert(data).select('id').single();
 if(error){$('quoteStatus').textContent='Request could not be saved. Please try again or call +91 95558 66196. Error: '+error.message;btn.disabled=false;return}
 const no='CKT-REQ-'+new Date().getFullYear()+'-'+String(row.id).padStart(5,'0');makePdf(data,no);$('quoteStatus').textContent='Request submitted successfully. Your PDF has been downloaded. Our team will contact you.';btn.disabled=false;$('publicQuoteForm').reset();$('monthlyBill').value='0';
});
})();