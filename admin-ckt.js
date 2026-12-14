(() => {
  const $ = id => document.getElementById(id);
  const client = window.supabase.createClient(window.CKT_SUPABASE_URL, window.CKT_SUPABASE_ANON_KEY);
  const status = (id, message, kind='') => { const el=$(id); if(el){el.textContent=message;el.className='admin-status '+kind;} };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const date = value => {const d=new Date(value);return Number.isNaN(d.getTime())?'—':d.toLocaleString('en-IN');};
  function showLogin(){ $('loginPanel').classList.remove('admin-hidden'); $('dashboard').classList.add('admin-hidden'); }
  function showDashboard(user){ $('loginPanel').classList.add('admin-hidden'); $('dashboard').classList.remove('admin-hidden'); $('welcome').textContent='Signed in as '+user.email; }

  async function loadData(){
    status('dashboardStatus','Loading CKT records…');
    const [enquiries,reviews] = await Promise.all([
      client.from('ckt_enquiries').select('*').order('created_at',{ascending:false}).limit(500),
      client.from('ckt_reviews').select('*').order('created_at',{ascending:false}).limit(500)
    ]);
    if(enquiries.error){status('dashboardStatus','Could not load enquiries: '+enquiries.error.message,'admin-error');return;}
    if(reviews.error){status('dashboardStatus','Could not load reviews: '+reviews.error.message,'admin-error');return;}
    const es=enquiries.data||[], rs=reviews.data||[];
    $('enquiryCount').textContent=es.length;
    $('pendingCount').textContent=rs.filter(r=>r.status==='pending').length;
    $('approvedCount').textContent=rs.filter(r=>r.status==='approved').length;
    $('enquiryRows').innerHTML=es.length?es.map(r=>'<tr><td>'+esc(date(r.created_at))+'</td><td><strong>'+esc(r.name)+'</strong><br>'+esc(r.city||'')+'</td><td><a href="tel:'+esc(r.mobile)+'">'+esc(r.mobile)+'</a></td><td>'+esc(r.service||'')+'<br>'+esc(r.property_type||'')+'<br>'+esc(r.message||'')+'</td><td><select class="admin-field enquiry-status" style="max-width:150px;margin:0" data-id="'+esc(r.id)+'"><option value="new" '+(r.status==='new'?'selected':'')+'>New</option><option value="contacted" '+(r.status==='contacted'?'selected':'')+'>Contacted</option><option value="interested" '+(r.status==='interested'?'selected':'')+'>Interested</option><option value="converted" '+(r.status==='converted'?'selected':'')+'>Converted</option><option value="closed" '+(r.status==='closed'?'selected':'')+'>Closed</option></select></td></tr>').join(''):'<tr><td colspan="5">No CKT enquiries yet.</td></tr>';
    $('reviewRows').innerHTML=rs.length?rs.map(r=>'<tr><td>'+esc(date(r.created_at))+'</td><td>'+esc(r.reviewer_name)+'<br>'+esc(r.reviewer_city||'')+'</td><td>'+esc(r.rating)+'/5</td><td>'+esc(r.review_text)+'</td><td><span class="admin-pill">'+esc(r.status)+'</span><div class="admin-actions" style="margin-top:8px">'+(r.status!=='approved'?'<button class="admin-btn review-action" data-id="'+esc(r.id)+'" data-status="approved">Approve</button>':'')+(r.status!=='rejected'?'<button class="admin-btn danger review-action" data-id="'+esc(r.id)+'" data-status="rejected">Reject</button>':'')+'</div></td></tr>').join(''):'<tr><td colspan="5">No customer reviews yet.</td></tr>';
    document.querySelectorAll('.enquiry-status').forEach(el=>el.addEventListener('change',async()=>{const {error}=await client.from('ckt_enquiries').update({status:el.value}).eq('id',el.dataset.id);if(error)status('dashboardStatus','Update failed: '+error.message,'admin-error');else status('dashboardStatus','Enquiry status updated.','admin-ok');}));
    document.querySelectorAll('.review-action').forEach(btn=>btn.addEventListener('click',async()=>{btn.disabled=true;const {error}=await client.from('ckt_reviews').update({status:btn.dataset.status}).eq('id',btn.dataset.id);if(error){status('dashboardStatus','Review update failed: '+error.message,'admin-error');btn.disabled=false;}else{status('dashboardStatus','Review '+btn.dataset.status+'.','admin-ok');await loadData();}}));
    status('dashboardStatus',es.length+' CKT enquiries and '+rs.length+' reviews loaded.','admin-ok');
  }

  async function verify(){
    const {data:{user},error}=await client.auth.getUser();
    if(error||!user){showLogin();return;}
    const {data:allowed,error:rpcError}=await client.rpc('is_ckt_admin');
    if(rpcError||allowed!==true){await client.auth.signOut();showLogin();status('loginStatus','This account is not authorized for the CKT dashboard.','admin-error');return;}
    showDashboard(user);await loadData();
  }
  $('loginForm').addEventListener('submit',async event=>{
    event.preventDefault();$('loginButton').disabled=true;status('loginStatus','Signing in…');
    const {error}=await client.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
    $('loginButton').disabled=false;
    if(error){status('loginStatus',error.message,'admin-error');return;}
    await verify();
  });
  $('logoutBtn').addEventListener('click',async()=>{await client.auth.signOut();showLogin();});
  $('refreshBtn').addEventListener('click',loadData);
  verify();
})();