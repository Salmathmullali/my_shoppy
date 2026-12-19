(function () {
  var config = window.SUPABASE_CONFIG || {};
  var configured = config.url && config.anonKey;
  window.shopDb = configured ? window.supabase.createClient(config.url, config.anonKey) : null;
  var grid = document.getElementById('mgrid');
  if (!grid) return;
  if (!configured) {
    grid.insertAdjacentHTML('beforebegin', '<p class="sdesc text-center" role="status">Product catalogue is in preview mode. Connect Supabase to show live products.</p>');
    return;
  }
  grid.innerHTML = '';
  var status = document.createElement('p'); status.className = 'sdesc text-center'; status.setAttribute('role','status');
  grid.before(status);
  function escape(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function price(n, currency) { return new Intl.NumberFormat(undefined,{style:'currency',currency:currency || 'USD'}).format(n); }
  var products = [];
  function card(p) {
    var category = String(p.category || '').toLowerCase().replace(/[^a-z0-9]+/g,'');
    return '<div class="col-sm-6 col-lg-4 mwrap" data-c="'+escape(category)+'"><a class="mcard" href="product.html?id='+encodeURIComponent(p.id)+'"><div class="mimg"><img src="'+escape(p.image_url || '')+'" alt="'+escape(p.name)+'" loading="lazy">'+(p.best_seller?'<div class="mbdg hot">Best Seller</div>':'')+'</div><div class="mbody"><div class="mcat">'+escape(p.category)+'</div><div class="mtit">'+escape(p.name)+'</div><div class="mdesc">'+escape(p.description || '')+'</div><div class="mfoot"><div><div class="mprice">'+price(p.price,p.currency)+(p.original_price?'<small>'+price(p.original_price,p.currency)+'</small>':'')+'</div></div><span class="madd" aria-hidden="true"><i class="fas fa-arrow-right"></i></span></div></div></a></div>';
  }
  function render() {
    var q = (document.getElementById('productSearch')?.value || '').trim().toLowerCase();
    var cat = document.getElementById('productCategory')?.value || 'all';
    var order = document.getElementById('productSort')?.value || 'featured';
    var shown = products.filter(function(p) { return (cat === 'all' || p.category.toLowerCase() === cat.toLowerCase()) && (!q || (p.name+' '+p.category+' '+p.description).toLowerCase().includes(q)); });
    if(order==='price-asc') shown.sort((a,b)=>a.price-b.price);
    if(order==='price-desc') shown.sort((a,b)=>b.price-a.price);
    grid.innerHTML = shown.map(card).join('');
    status.textContent = shown.length ? '' : (products.length ? 'No products match your search.' : 'No products are published yet. Please check back soon.');
  }
  window.loadProducts = async function () {
    status.textContent = 'Loading products…';
    var result = await window.shopDb.from('products').select('*').eq('published',true).order('featured',{ascending:false}).order('created_at',{ascending:false});
    if (result.error) { status.textContent = 'Products could not be loaded. Check the Supabase setup and try again.'; return; }
    products = result.data || [];
    render();
  };
  window.loadProducts();
  ['productSearch','productCategory','productSort'].forEach(function(id) { var input=document.getElementById(id); if(input) input.addEventListener('input',render); });
}());
