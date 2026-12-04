import React, { useEffect, useMemo, useRef, useState } from 'react';
import AdminPanel from './AdminPanel.jsx';
import { supabase } from './supabase';

const products = [
{id:1,name:'The Atelier Blazer',category:'Men',type:'Outerwear',price:18900,tag:'BESTSELLER',tone:'sand',image:'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=85'},
{id:2,name:'Sculpted Everyday Shirt',category:'Men',type:'Shirts',price:7900,tag:'NEW ARRIVAL',tone:'stone',image:'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=900&q=85'},
{id:3,name:'The Form Trousers',category:'Men',type:'Trousers',price:9900,tag:'SPECIAL OFFER',tone:'olive',image:'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=900&q=85'},
{id:7,name:'Essential Overshirt',category:'Men',type:'Shirts',price:8500,tag:'',tone:'brown',image:'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900&q=85'}
];
const money = n => 'Rs. ' + n.toLocaleString('en-PK');

const seasonCss = `
/* QORVÉLI / Editorial seasonal sections + swipe carousel */
.seasonal-editorial{background:#f4f1ea}
.seasonal-intro h2,.season-row-heading h3{font-family:'Playfair Display',serif;font-weight:500;letter-spacing:-.035em;text-transform:none;line-height:.98}
.seasonal-intro h2{font-size:clamp(52px,8.5vw,128px)}
.season-row-heading h3{font-size:clamp(44px,6.4vw,96px);margin:14px 0 10px}
.seasonal-intro h2 i,.season-row-heading h3 i{font-family:'Playfair Display',serif;font-style:italic;font-weight:400;color:#9b796b}
.season-row-heading>div>span{font-size:9px;letter-spacing:2px}
.season-carousel{position:relative}
.season-products{scroll-behavior:smooth;scroll-snap-type:x proximity;scrollbar-width:none;-webkit-overflow-scrolling:touch;cursor:grab;user-select:none;touch-action:pan-x pan-y;gap:20px;padding-bottom:6px}
.season-products::-webkit-scrollbar{display:none}
.season-products.dragging{cursor:grabbing;scroll-behavior:auto;scroll-snap-type:none}
.season-product{flex:0 0 clamp(240px,29vw,380px)}
.season-product-image{height:clamp(320px,40vw,500px);border-radius:2px}
.season-product-image img{pointer-events:none}
.season-product>div{padding-top:15px;font-size:11px}
.season-controls{display:flex;align-items:center;gap:26px;margin-top:22px}
.season-progress{flex:1;height:1px;background:#cfcabf;position:relative;overflow:hidden}
.season-progress i{position:absolute;inset:0;background:#171614;transform-origin:left;transition:transform .25s ease}
.season-arrows{display:flex;gap:10px}
.season-arrows button{width:46px;height:46px;border-radius:50%;border:1px solid #171614;background:transparent;font-size:17px;color:#171614;cursor:pointer;transition:background .25s,color .25s,opacity .25s}
.season-arrows button:hover:not(:disabled){background:#171614;color:#fff}
.season-arrows button:disabled{opacity:.25;cursor:default}
@media(max-width:620px){.season-row-heading h3{font-size:46px}.season-product{flex-basis:74vw}.season-arrows button{width:40px;height:40px}.season-controls{gap:16px}}
@media(prefers-reduced-motion:reduce){.season-products{scroll-behavior:auto}}

/* QORVÉLI / Opening intro animation */
.intro{position:fixed;inset:0;z-index:9999;background:#11110f;color:#f4f1ea;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;transition:transform .95s cubic-bezier(.77,0,.18,1)}
.intro-exit{transform:translateY(-100%)}
.intro-word{display:flex;font:500 clamp(46px,11vw,150px)/1.05 'Playfair Display',serif;letter-spacing:.04em}
.intro-word span{display:block;overflow:hidden;padding:0 .01em}
.intro-word b{display:block;font-weight:500;transform:translateY(112%);animation:introRise .95s cubic-bezier(.2,.8,.2,1) forwards}
.intro-line{height:1px;width:0;margin-top:22px;background:repeating-linear-gradient(90deg,#b8a78e 0 7px,transparent 7px 12px);animation:introLine 1.3s cubic-bezier(.6,0,.2,1) .95s forwards}
.intro-tag{margin:20px 0 0;font-size:10px;letter-spacing:4px;color:#b8a78e;opacity:0;animation:introFade .8s ease 1.6s forwards}
.intro-count{position:absolute;right:5vw;bottom:5vh;font:500 12px 'DM Sans',sans-serif;letter-spacing:3px;color:#8d877a}
.intro-skip{position:absolute;left:5vw;bottom:5vh;background:none;border:0;color:#8d877a;font:500 10px 'DM Sans',sans-serif;letter-spacing:3px;cursor:pointer}
.intro-skip:hover{color:#f4f1ea}
@keyframes introRise{to{transform:translateY(0)}}
@keyframes introLine{to{width:min(340px,62vw)}}
@keyframes introFade{to{opacity:1}}

/* QORVÉLI / Hero slider + shop by category */
.hslider{position:relative;height:clamp(440px,68vh,760px);overflow:hidden;background:#11110f}
.hslide{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity 1s ease,visibility 1s}
.hslide.on{opacity:1;visibility:visible}
.hslide img{width:100%;height:100%;object-fit:cover;transform:scale(1.08);transition:transform 6.5s ease-out}
.hslide.on img{transform:scale(1)}
.hslide-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(10,10,9,.62),rgba(10,10,9,.08) 65%)}
.hslide-copy{position:absolute;left:7.5%;bottom:14%;max-width:min(560px,84%);color:#fff;opacity:0;transform:translateY(24px);transition:opacity .9s ease .35s,transform .9s ease .35s}
.hslide.on .hslide-copy{opacity:1;transform:none}
.hslide-copy p{font-size:10px;letter-spacing:3px;margin:0 0 16px;color:#e5ded1}
.hslide-copy h1{font:500 clamp(40px,7vw,104px)/.98 'Playfair Display',serif;margin:0 0 28px;letter-spacing:-.03em}
.hslide-copy button{background:#fff;color:#171614;border:0;padding:15px 26px;font-size:10px;letter-spacing:2px;cursor:pointer;transition:background .25s,color .25s}
.hslide-copy button:hover{background:#171614;color:#fff}
.harrow{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.88);color:#171614;font-size:26px;line-height:1;cursor:pointer;z-index:2;transition:background .25s}
.harrow:hover{background:#fff}.harrow.prev{left:2.2%}.harrow.next{right:2.2%}
.hdots{position:absolute;left:0;right:0;bottom:22px;display:flex;justify-content:center;gap:9px;z-index:2}
.hdots button{width:8px;height:8px;border-radius:50%;border:1px solid #fff;background:transparent;padding:0;cursor:pointer;transition:background .25s,transform .25s}
.hdots button.on{background:#fff;transform:scale(1.25)}
.shopcat{padding:clamp(50px,7vw,90px) 5% 20px;background:#fff;text-align:center}
.shopcat h2{font:500 clamp(30px,4vw,52px)/1 'Playfair Display',serif;margin:0 0 8px}
.shopcat h2 i{font-style:italic;color:#9b796b;font-weight:400}
.shopcat>p{font-size:11px;letter-spacing:2px;color:#777168;margin:0 0 38px}
.shopcat-row{display:flex;justify-content:center;gap:clamp(18px,3.5vw,48px);flex-wrap:wrap}
.shopcat-row button{background:none;border:0;padding:0;cursor:pointer;display:grid;gap:14px;justify-items:center;font-size:10px;letter-spacing:1.6px;color:#24221e}
.shopcat-row span.circle{width:clamp(96px,13vw,160px);height:clamp(96px,13vw,160px);border-radius:50%;overflow:hidden;background:#e8e4da;display:block;box-shadow:0 0 0 1px #e3dfd5;transition:transform .5s cubic-bezier(.2,.7,.2,1),box-shadow .3s}
.shopcat-row span.circle img{width:100%;height:100%;object-fit:cover}
.shopcat-row button:hover span.circle{transform:translateY(-6px);box-shadow:0 0 0 2px #171614}
@media(max-width:620px){.hslide-copy{bottom:16%}.harrow{width:36px;height:36px;font-size:22px}.shopcat-row{gap:16px}}
@media(prefers-reduced-motion:reduce){.hslide,.hslide img,.hslide-copy{transition:none}}
`;


// Horizontal product carousel: mouse drag, touch swipe, arrow buttons, smooth scroll.
// Opening intro: wordmark reveal + stitch line + curtain lift. Plays once per browser tab session.
function IntroSplash() {
  const [phase, setPhase] = useState(() => {
    try {
      if (sessionStorage.getItem('qv_intro') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done';
    } catch (e) {}
    return 'play';
  });
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (phase === 'done') return;
    document.body.style.overflow = 'hidden';
    const t0 = performance.now(); let raf;
    const tick = n => { const p = Math.min(100, Math.round((n - t0) / 2300 * 100)); setPct(p); if (p < 100) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const t1 = setTimeout(() => setPhase(p => p === 'play' ? 'exit' : p), 2700);
    return () => { cancelAnimationFrame(raf); clearTimeout(t1); };
  }, []);
  useEffect(() => {
    if (phase !== 'exit') return;
    const t = setTimeout(() => setPhase('done'), 950);
    return () => clearTimeout(t);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'done') return;
    document.body.style.overflow = '';
    try { sessionStorage.setItem('qv_intro', '1'); } catch (e) {}
  }, [phase]);
  useEffect(() => () => { document.body.style.overflow = ''; }, []);
  if (phase === 'done') return null;
  const skip = () => setPhase(p => p === 'play' ? 'exit' : p);
  return <div className={'intro' + (phase === 'exit' ? ' intro-exit' : '')} onClick={skip} role="presentation">
    <div className="intro-word" aria-label="QORVÉLI">{'QORVÉLI'.split('').map((c, i) => <span key={i}><b style={{ animationDelay: (0.25 + i * 0.09) + 's' }}>{c}</b></span>)}</div>
    <div className="intro-line"></div>
    <p className="intro-tag">STYLE WITHOUT LIMITS.</p>
    <div className="intro-count">{String(pct).padStart(3, '0')}</div>
    <button className="intro-skip" onClick={e => { e.stopPropagation(); skip(); }}>SKIP ↗</button>
  </div>;
}

// Full-width hero banner slider: autoplay, arrows, dots, touch swipe.
function HeroSlider({ slides, onShop }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const touchX = useRef(null);
  useEffect(() => {
    if (hold || slides.length < 2) return;
    const t = setInterval(() => setI(x => (x + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [hold, slides.length]);
  const go = d => setI(x => (x + d + slides.length) % slides.length);
  return <section className="hslider" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
    onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
    onTouchEnd={e => { if (touchX.current == null) return; const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1); touchX.current = null; }}>
    {slides.map((s, k) => <div key={k} className={'hslide' + (k === i ? ' on' : '')} aria-hidden={k !== i}>
      <img src={s.image} alt={s.title} />
      <div className="hslide-shade"></div>
      <div className="hslide-copy">
        <p>QORVÉLI / {s.kicker}</p>
        <h1>{s.title}</h1>
        <button onClick={() => onShop(s.type)}>SHOP NOW <span>↗</span></button>
      </div>
    </div>)}
    {slides.length > 1 && <>
      <button className="harrow prev" onClick={() => go(-1)} aria-label="Previous slide">‹</button>
      <button className="harrow next" onClick={() => go(1)} aria-label="Next slide">›</button>
      <div className="hdots">{slides.map((_, k) => <button key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={'Slide ' + (k + 1)}></button>)}</div>
    </>}
  </section>;
}

function SeasonCarousel({ items, money, onOpen }) {
  const track = useRef(null);
  const drag = useRef({ down: false, moved: false, startX: 0, startLeft: 0 });
  const [progress, setProgress] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = track.current; if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    setEdge({ start: el.scrollLeft <= 2, end: max <= 2 || el.scrollLeft >= max - 2 });
  };
  useEffect(() => { update(); window.addEventListener('resize', update); return () => window.removeEventListener('resize', update); }, [items.length]);

  const go = dir => { const el = track.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' }); };

  const onPointerDown = e => {
    if (e.pointerType !== 'mouse') return; // touch uses native swipe
    const el = track.current;
    drag.current = { down: true, moved: false, startX: e.clientX, startLeft: el.scrollLeft };
  };
  const onPointerMove = e => {
    const d = drag.current; if (!d.down) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 5) { d.moved = true; track.current.classList.add('dragging'); }
    if (d.moved) track.current.scrollLeft = d.startLeft - dx;
  };
  const endDrag = () => {
    const d = drag.current; if (!d.down) return;
    d.down = false;
    track.current.classList.remove('dragging');
    setTimeout(() => { d.moved = false; }, 0);
  };
  const onClickCapture = e => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); } };

  if (!items.length) return <p className="season-empty">New pieces for this edit are coming soon.</p>;

  return <div className="season-carousel">
    <div className="season-products" ref={track} onScroll={update}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag}
      onPointerLeave={endDrag} onPointerCancel={endDrag} onClickCapture={onClickCapture}>
      {items.map(p => <article className="season-product" key={p.id}>
        <button className="season-product-image" onClick={() => onOpen(p)} draggable={false}>
          <img src={p.image} alt={p.name} draggable={false} loading="lazy" />
          <span>VIEW PIECE ↗</span>
        </button>
        <div><b>{p.name}</b><span>{money(p.price)}</span></div>
      </article>)}
    </div>
    <div className="season-controls">
      <div className="season-progress"><i style={{ transform: `scaleX(${Math.max(0.08, progress)})` }} /></div>
      <div className="season-arrows">
        <button onClick={() => go(-1)} disabled={edge.start} aria-label="Scroll left">←</button>
        <button onClick={() => go(1)} disabled={edge.end} aria-label="Scroll right">→</button>
      </div>
    </div>
  </div>;
}


export default function App() {
  const [catalogue,setCatalogue] = useState(products);
  useEffect(() => { let live=true; if(!import.meta.env.VITE_SUPABASE_URL) return; (async()=>{ const {data,error}=await supabase.from('products').select('*,categories(name,slug),product_images(storage_path,image_url,sort_order),product_variants(size,color,stock)').eq('status','active').order('created_at',{ascending:false}); if(!live||error||!data?.length)return; const mapped=data.filter(p=>p.gender==='Men').map(p=>({...p,id:p.id,category:'Men',type:p.categories?.name || (/jacket|coat|blazer/i.test(p.name)?'Outerwear':/trouser|pant/i.test(p.name)?'Trousers':/shirt|overshirt/i.test(p.name)?'Shirts':/knit/i.test(p.name)?'Knitwear':'Clothing'),tag:p.featured?'FEATURED':'',tone:'cream',image:p.product_images?.[0]?.image_url || (p.product_images?.[0]?.storage_path ? supabase.storage.from('qorveli-products').getPublicUrl(p.product_images[0].storage_path).data.publicUrl : 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=85')})); if(mapped.length)setCatalogue(mapped); })(); return ()=>{live=false}; },[]);
  const [gender,setGender] = useState('Men');
  const [category,setCategory] = useState('All pieces');
  const [edit,setEdit] = useState('All edits');
  const [query,setQuery] = useState('');
  const [sort,setSort] = useState('featured');
  const [cart,setCart] = useState([]);
  const [wishlist,setWishlist] = useState([]);
  const [drawer,setDrawer] = useState(false);
  const [checkoutOpen,setCheckoutOpen] = useState(false);
  const [paymentDialog,setPaymentDialog] = useState(false);
  const [checkoutBusy,setCheckoutBusy] = useState(false);
  const [checkoutMessage,setCheckoutMessage] = useState('');
  const [checkout,setCheckout] = useState({name:'',email:'',phone:'',address:'',city:'',country:'Pakistan',postalCode:'',payment:'Cash on delivery'});
  const [page,setPage] = useState('shop');
  const [selectedProduct,setSelectedProduct] = useState(null);
  const [selectedSize,setSelectedSize] = useState('M');
  const [selectedColor,setSelectedColor] = useState('Black');
  const [mobileMenu,setMobileMenu] = useState(false);
  const [notice,setNotice] = useState('');
  const [studioTab,setStudioTab] = useState('Design workspace');
  const [studioFabric,setStudioFabric] = useState('Silk satin');
  const [studioColor,setStudioColor] = useState('#b8a78e');

  const shown = useMemo(() => {
    let list = catalogue.filter(p => p.category==='Men' && (gender==='All' || p.category===gender) && (category==='All pieces' || p.type===category) && (edit==='All edits' || (edit==='New arrivals' && p.tag==='NEW ARRIVAL') || (edit==='Best sellers' && p.tag==='BESTSELLER') || (edit==='Special offers' && p.tag==='SPECIAL OFFER')) && (p.name.toLowerCase().includes(query.toLowerCase())));
    if(sort==='low') list=[...list].sort((a,b)=>a.price-b.price);
    if(sort==='high') list=[...list].sort((a,b)=>b.price-a.price);
    return list;
  },[catalogue,gender,category,edit,query,sort]);
  const cartCount = cart.reduce((n,p)=>n+p.qty,0);
  const total = cart.reduce((n,p)=>n+p.price*p.qty,0);
  const add = (p,variant={}) => {const item={...p,...variant};const key=`${p.id}-${variant.size||'default'}-${variant.color||'default'}`;setCart(old=>{const found=old.find(x=>x.cartKey===key);return found?old.map(x=>x.cartKey===key?{...x,qty:x.qty+1}:x):[...old,{...item,cartKey:key,qty:1}]});setNotice('Added to your bag');setDrawer(true);};
  const toggleWish = id => setWishlist(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  async function placeOrder(e){
    e.preventDefault();
    if(!cart.length) return;
    setCheckoutBusy(true); setCheckoutMessage('');
    const items = cart.map(p=>({product_id:p.id,quantity:p.qty,size:p.size||null,color:p.color||null}));
    const {data,error} = await supabase.rpc('place_guest_order',{
      p_customer_name:checkout.name,
      p_customer_email:checkout.email,
      p_phone:checkout.phone,
      p_shipping_address:{address:checkout.address,city:checkout.city,country:checkout.country,postal_code:checkout.postalCode},
      p_items:items,
      p_payment_method:checkout.payment
    });
    setCheckoutBusy(false);
    if(error){setCheckoutMessage(error.message||'Order could not be placed. Please try again.');return;}
    const order = Array.isArray(data)?data[0]:data;
    setCheckoutMessage('Order placed successfully! Your order number is #'+order.order_number+'.');
    setCart([]); setCheckoutOpen(false); setNotice('Your QORVÉLI order #'+order.order_number+' has been received.');
  }
  const categories = ['All pieces','Outerwear','Shirts','Trousers','Knitwear'];
  const menStock = catalogue.filter(p=>p.category==='Men');
  const shopType = t => {setGender('Men');setCategory(t||'All pieces');setEdit('All edits');setPage('shop');setTimeout(()=>document.getElementById('collection')?.scrollIntoView({behavior:'smooth'}),50);};
  const imgFor = (type,k) => (menStock.find(p=>p.type===type)||menStock[k%Math.max(1,menStock.length)]||{}).image;
  const heroSlides = [{kicker:'THE NEW SEASON',title:'Form in motion.',type:'',image:menStock[0]?.image},{kicker:'THE WINTER COLLECTION',title:'Winter edit.',type:'Outerwear',image:imgFor('Outerwear',1)},{kicker:'THE SUMMER COLLECTION',title:'Summer shirts.',type:'Shirts',image:imgFor('Shirts',2)},{kicker:'THE AUTUMN COLLECTION',title:'Tailored trousers.',type:'Trousers',image:imgFor('Trousers',3)}].filter(x=>x.image);
  const seasonalGroups = [{name:'WINTER',title:'Winter',accent:'collection.',note:'THE WINTER COLLECTION',types:['Outerwear','Knitwear']},{name:'SUMMER',title:'Summer',accent:'collection.',note:'THE SUMMER COLLECTION',types:['Shirts','Trousers']},{name:'SPRING',title:'Spring',accent:'collection.',note:'THE SPRING COLLECTION',types:['Shirts']},{name:'AUTUMN',title:'Autumn',accent:'collection.',note:'THE AUTUMN COLLECTION',types:['Outerwear','Trousers']}];

  return <div className="site">
    <style>{seasonCss}</style>
    <IntroSplash/>
    <div className="announcement">COMPLIMENTARY DELIVERY ON ORDERS OVER RS. 20,000 <span>✦</span> MADE TO MOVE WITH YOU</div>
    <header className="header">
      <button className="menu-button" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu">☰</button>
      <nav className={mobileMenu?'nav open':'nav'}>
        <button onClick={()=>{setGender('Men');setCategory('All pieces');setEdit('All edits');setPage('shop');setMobileMenu(false)}}>MEN</button>
        
        <button onClick={()=>{setGender('Men');setCategory('All pieces');setEdit('All edits');setPage('shop');setMobileMenu(false)}}>COLLECTION</button>
        <a href="#story" onClick={()=>setMobileMenu(false)}>OUR STORY</a>
      </nav>
      <button className="wordmark" onClick={()=>{setPage('shop');setGender('All')}}>QORVÉLI<span>STYLE WITHOUT LIMITS.</span></button>
      <div className="header-actions">
        <button className="search-toggle" onClick={()=>document.getElementById('search').focus()}>SEARCH</button>
        <button onClick={()=>setPage(page==='account'?'shop':'account')}>ACCOUNT</button>
        <button className="bag-link" onClick={()=>setDrawer(true)}>BAG ({cartCount})</button>
      </div>
    </header>

    {page==='account' ? <main className="account-page"><p className="eyebrow">YOUR QORVÉLI</p><h1>Welcome to<br/><i>your space.</i></h1><p>Customer accounts and order history will be connected when the store backend is configured.</p><button className="dark-button" onClick={()=>setPage('shop')}>BACK TO THE COLLECTION</button></main> :
    page==='admin' ? <AdminPanel onStorefront={()=>setPage('shop')} /> :
    page==='studio' ? <main className="studio-shell"><aside className="studio-sidebar"><button className="studio-back" onClick={()=>setPage('admin')}>← BACK TO COMMERCE</button><div className="studio-brand">QORVÉLI<span>STUDIO / 01</span></div><p>WORKSPACE</p>{['Design workspace','Fabric library','Production quotes','Upload to production'].map(x=><button key={x} className={studioTab===x?'studio-nav-active':''} onClick={()=>setStudioTab(x)}>{x}</button>)}<div className="studio-sidebar-foot">FASHION SYSTEMS<br/><span>CONCEPT WORKSPACE · 2026</span></div></aside><section className="studio-content"><header className="studio-header"><div><p className="studio-kicker">QORVÉLI / CREATIVE OPERATIONS</p><h1>{studioTab}</h1></div><span className="studio-status">● CONCEPT MODE</span></header>{studioTab==='Design workspace' ? <><div className="studio-intro"><div><small>GARMENT DEVELOPMENT / 001</small><h2>Shape the next<br/><i>statement piece.</i></h2><p>Explore garment direction, material character and colour stories in one creative workspace.</p></div><div className="studio-visual"><div className="studio-orbit orbit-one"></div><div className="studio-orbit orbit-two"></div><div className="studio-garment"><span>Q.</span></div><small>GARMENT PREVIEW · CONCEPT</small></div></div><div className="studio-workgrid"><section className="studio-card"><div className="studio-card-head"><b>01 / MATERIAL SELECTOR</b><span>CHOOSE A TEXTURE</span></div><div className="fabric-options">{['Silk satin','Organic cotton','Linen blend','Wool twill'].map((x,i)=><button key={x} className={studioFabric===x?'fabric-selected':''} onClick={()=>setStudioFabric(x)}><span className={'fabric-swatch fabric-'+i}></span>{x}</button>)}</div><p className="studio-selected">SELECTED MATERIAL <b>{studioFabric}</b></p></section><section className="studio-card"><div className="studio-card-head"><b>02 / COLOUR STORY</b><span>PALETTE</span></div><div className="studio-colors">{[{c:'#b8a78e',n:'OAT'},{c:'#252521',n:'INK'},{c:'#747866',n:'SAGE'},{c:'#e5ded1',n:'BONE'},{c:'#765b50',n:'CLAY'}].map(x=><button key={x.c} onClick={()=>setStudioColor(x.c)} className={studioColor===x.c?'color-selected':''} title={x.n}><i style={{background:x.c}}></i><small>{x.n}</small></button>)}</div><p className="studio-selected">ACTIVE COLOUR <b>{studioColor.toUpperCase()}</b></p></section></div><section className="studio-card studio-production"><div className="studio-card-head"><b>03 / PRODUCTION PIPELINE</b><span>DESIGN TO DELIVERY</span></div><div className="production-steps"><div className="step-current"><b>01</b><span>Concept</span><small>IN PROGRESS</small></div><div><b>02</b><span>Sample</span><small>UP NEXT</small></div><div><b>03</b><span>Approval</span><small>WAITING</small></div><div><b>04</b><span>Production</span><small>WAITING</small></div></div></section></> : studioTab==='Fabric library' ? <section className="studio-card studio-library"><div className="studio-card-head"><b>MATERIAL LIBRARY</b><span>STARTER SWATCH COLLECTION</span></div><div className="library-grid">{['Silk satin','Organic cotton','Linen blend','Wool twill','Recycled denim','Fine rib knit'].map((x,i)=><button key={x} onClick={()=>{setStudioFabric(x);setStudioTab('Design workspace')}}><span className={'fabric-swatch fabric-'+(i%4)}></span><b>{x}</b><small>VIEW IN WORKSPACE ↗</small></button>)}</div></section> : studioTab==='Production quotes' ? <section className="studio-card studio-library"><div className="studio-card-head"><b>MANUFACTURER QUOTES</b><span>DEMO DATA</span></div><div className="quote-row"><span>Atelier sample run<small>Sample development · 25 units</small></span><b>Awaiting quote</b></div><div className="quote-row"><span>Core collection<small>Cut & sew · 100 units</small></span><b>Not requested</b></div><p className="studio-note">Manufacturer accounts and live quote requests will be connected in a later production-management phase.</p></section> : <section className="studio-card studio-library"><div className="studio-card-head"><b>UPLOAD DESIGN FILES</b><span>PRODUCTION HANDOFF</span></div><div className="studio-upload"><span>↑</span><b>Prepare a design handoff</b><p>Upload garment sketches, tech packs or reference artwork when file storage is connected.</p><button onClick={()=>setNotice('File upload will activate when secure project storage is connected.')}>＋ SELECT DESIGN FILE</button></div><p className="studio-note">This is a workflow preview. Files are not uploaded or sent to a manufacturer yet.</p></section>}<footer className="studio-footer">QORVÉLI STUDIO · CREATIVE WORKSPACE PREVIEW <button onClick={()=>setPage('shop')}>VIEW STOREFRONT ↗</button></footer></section></main> :
    page==='product' && selectedProduct ? <main className="product-detail"><button className="back-link" onClick={()=>setPage('shop')}>← BACK TO COLLECTION</button><div className="detail-layout"><div className="detail-gallery"><img className="detail-main-image" src={selectedProduct.image} alt={selectedProduct.name}/><div className="detail-thumbs"><img src={selectedProduct.image} alt="Product view"/><img src={selectedProduct.image} alt="Product detail"/><img src={selectedProduct.image} alt="Product texture"/></div></div><div className="detail-info"><p className="eyebrow">QORVÉLI / {selectedProduct.category.toUpperCase()}</p><h1>{selectedProduct.name}</h1><div className="detail-rating">★★★★★ <span>4.8 · Customer favourite</span></div><strong className="detail-price">{money(selectedProduct.price)}</strong><p className="detail-copy">A considered wardrobe essential, designed with a modern silhouette and thoughtful details. Made to bring effortless confidence to everyday dressing.</p><div className="detail-option"><b>COLOUR</b><span>{selectedColor}</span></div><div className="swatches">{['Black','Stone','Sand'].map(x=><button key={x} className={selectedColor===x?'chosen':''} onClick={()=>setSelectedColor(x)} aria-label={x} title={x}><i style={{background:({Black:'#171714',Stone:'#b8b3a8',Sand:'#c9b99d'})[x]}}/></button>)}</div><div className="detail-option"><b>SELECT SIZE</b><span>Size guide ↗</span></div><div className="sizes">{['XS','S','M','L','XL'].map(x=><button key={x} className={selectedSize===x?'chosen':''} onClick={()=>setSelectedSize(x)}>{x}</button>)}</div><button className="dark-button detail-add" onClick={()=>add(selectedProduct,{size:selectedSize,color:selectedColor})}>ADD TO BAG · {money(selectedProduct.price)}</button><div className="detail-accordions"><details open><summary>PRODUCT DESCRIPTION</summary><p>Refined everyday design, versatile styling and a considered fit. A timeless addition to your wardrobe.</p></details><details><summary>DETAILS & CARE</summary><p>Care instructions and exact fabric composition will be added with verified product information.</p></details><details><summary>DELIVERY & RETURNS</summary><p>Delivery options and return policy will be confirmed at checkout.</p></details></div><div className="review-preview"><b>Customer reviews</b><p>★★★★★ <span>4.8 out of 5 · Preview rating</span></p><small>Verified customer reviews will appear here once customer accounts and orders are active.</small></div></div></div></main> :
    <>
      <HeroSlider slides={heroSlides} onShop={shopType}/>
      <section className="intro-strip"><span>DESIGNED WITH INTENTION</span><b>✳</b><span>MADE FOR EVERY DAY</span><b>✳</b><span>DEFINED BY YOU</span></section><div className="brand-marquee">NEW SEASON&nbsp; ✳ &nbsp;NEW PERSPECTIVE&nbsp; ✳ &nbsp;STYLE WITHOUT LIMITS&nbsp; ✳ &nbsp;NEW SEASON&nbsp; ✳</div><section className="shopcat"><h2>Shop by <i>category.</i></h2><p>FIND YOUR PIECE</p><div className="shopcat-row">{categories.filter(c=>c!=='All pieces').map((c,k)=><button key={c} onClick={()=>shopType(c)}><span className="circle"><img src={(menStock.find(p=>p.type===c)||menStock[k%Math.max(1,menStock.length)]||{}).image} alt={c} loading="lazy"/></span>{c.toUpperCase()}</button>)}</div></section>
      <section className="seasonal section seasonal-editorial"><div className="seasonal-intro"><p className="eyebrow">QORVÉLI / THE YEAR IN STYLE</p><h2>Seasons of<br/><i>expression.</i></h2><p>Four considered edits. One point of view.</p></div>{seasonalGroups.map((season,index)=>{const items=menStock.filter(p=>season.types.includes(p.type));return <section className="season-row" key={season.name}><div className="season-row-heading"><div><p className="eyebrow">0{index+1} / QORVÉLI SEASONAL EDIT</p><h3>{season.title} <i>{season.accent}</i></h3><span>{season.note}</span></div><span className="season-count">{String(items.length).padStart(2,'0')} PIECES</span></div><SeasonCarousel items={items} money={money} onOpen={p=>{setSelectedProduct(p);setSelectedSize('M');setSelectedColor('Black');setPage('product')}}/></section>})}</section><section className="collection section" id="collection">
        <div className="section-heading"><div><p className="eyebrow">THE QORVÉLI EDIT</p><h2>Find your <i>form.</i></h2></div><p className="section-note">A considered edit of modern essentials<br/>and pieces worth keeping.</p></div>
        <div className="toolbar">
          <div className="gender-tabs">{['Men'].map(x=><button className="active" onClick={()=>{setGender('Men');setCategory('All pieces')}} key={x}>MEN</button>)}</div>
          <div className="tools-right"><input id="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search pieces..." /><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>
        </div>
        <div className="edit-filters">{['All edits','New arrivals','Best sellers','Special offers'].map(x=><button className={edit===x?'selected':''} key={x} onClick={()=>setEdit(x)}>{x.toUpperCase()}</button>)}</div><div className="category-row">{categories.map(c=><button className={category===c?'selected':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
        <div className="product-grid">{shown.map(p=><article className="product" key={p.id}><div className="product-image"><button className="product-open" onClick={()=>{setSelectedProduct(p);setSelectedSize('M');setSelectedColor('Black');setPage('product')}} aria-label={'View '+p.name}><img src={p.image} alt={p.name} loading="lazy"/></button>{p.tag&&<span className="product-tag">{p.tag}</span>}<button className={wishlist.includes(p.id)?'wish active':'wish'} onClick={()=>toggleWish(p.id)} aria-label="Toggle wishlist">{wishlist.includes(p.id)?'♥':'♡'}</button><button className="quick-add" onClick={()=>add(p)}>ADD TO BAG <span>＋</span></button></div><div className="product-meta"><div><button className="product-name" onClick={()=>{setSelectedProduct(p);setSelectedSize('M');setSelectedColor('Black');setPage('product')}}>{p.name}</button><p>{p.category} · {p.type}</p></div><strong>{money(p.price)}</strong></div><button className="view-details" onClick={()=>{setSelectedProduct(p);setSelectedSize('M');setSelectedColor('Black');setPage('product')}}>VIEW PRODUCT DETAILS ↗</button></article>)}</div>
        {shown.length===0&&<div className="empty">No pieces found. Try another search.</div>}
        <div className="center-action"><span>SHOWING {shown.length} OF {catalogue.length} PIECES</span><button className="outline-button" onClick={()=>{setGender('All');setCategory('All pieces');setEdit('All edits');setQuery('')}}>VIEW ALL PIECES ↗</button></div>
      </section>
      <section className="campaign" id="story"><img src={menStock[1]?.image || menStock[0]?.image || "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=1800&q=90"} alt="QORVÉLI menswear editorial"/><div className="campaign-copy"><p className="eyebrow light">A POINT OF VIEW</p><h2>Wear what<br/><i>moves you.</i></h2><p>Personal style is never about more.<br/>It is about knowing what matters.</p><button className="light-button" onClick={()=>{setGender('All');document.getElementById('collection').scrollIntoView({behavior:'smooth'})}}>EXPLORE THE EDIT ↗</button></div></section>
      <section className="values"><div><span>01 /</span><h3>Thoughtful<br/>design</h3><p>Clean lines. Considered details. Nothing without purpose.</p></div><div><span>02 /</span><h3>Everyday<br/>confidence</h3><p>Pieces that work with your life, not against it.</p></div><div><span>03 /</span><h3>Beyond<br/>the moment</h3><p>A modern wardrobe built around lasting style.</p></div></section>
      <section className="newsletter"><p className="eyebrow">A NOTE FROM QORVÉLI</p><h2>Stay in the <i>know.</i></h2><p>New collections, considered stories and first access.</p><form onSubmit={e=>{e.preventDefault();setNotice('Thank you. Newsletter signup will activate with the store backend.')}}><input type="email" placeholder="Your email address" required/><button>SUBSCRIBE ↗</button></form></section>
    </>}
    <footer className="footer">
      <div className="footer-editorial">
        <div className="footer-editorial-copy"><p className="eyebrow">THE QORVÉLI WORLD</p><h2>MAKE<br/><i>NOISE.</i></h2><p>Not made to blend in.<br/>Designed to move culture forward.</p><a href="#collection">DISCOVER THE COLLECTION ↗</a></div>
        <div className="footer-photo-grid">
          {menStock.slice(0,3).map(p=><img key={p.id} src={p.image} alt={p.name} loading="lazy"/>)}
        </div>
      </div>
      <div className="footer-news"><div><p className="eyebrow">A NOTE FROM QORVÉLI</p><h3>Stay close to <i>what’s new.</i></h3></div><form onSubmit={e=>{e.preventDefault();setNotice('Thank you. Newsletter signup will activate with the store backend.')}}><input type="email" placeholder="Enter your email address" required/><button type="submit">JOIN US ↗</button></form></div>
      <div className="footer-top"><div className="footer-brand"><div className="wordmark-static">QORVÉLI</div><p>STYLE WITHOUT LIMITS.</p></div><div><b>EXPLORE</b><a href="#collection">New arrivals</a><a href="#collection">Men</a></div><div><b>CLIENT CARE</b><a href="#footer">Shipping & returns</a><a href="#footer">Size guide</a><a href="#footer">Contact</a></div><div><b>FOLLOW THE JOURNEY</b><a href="#footer">Instagram ↗</a><a href="#footer">Pinterest ↗</a></div></div>
      <div className="footer-bottom"><span>© 2026 QORVÉLI. ALL RIGHTS RESERVED.</span><span>MADE FOR YOUR OWN KIND OF STYLE.</span><button onClick={()=>setPage('admin')}>ADMIN PREVIEW</button></div>
    </footer>

    {drawer&&<div className="overlay" onClick={()=>setDrawer(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your bag <i>({cartCount})</i></h2></div><button onClick={()=>setDrawer(false)}>✕</button></div>{notice&&<p className="notice">{notice}</p>}{cart.length===0?<div className="empty-bag"><p>Your bag is waiting for something considered.</p><button className="dark-button" onClick={()=>setDrawer(false)}>CONTINUE SHOPPING</button></div>:<><div className="cart-items">{cart.map(p=><div className="cart-item" key={p.id}><img src={p.image} alt={p.name}/><div><h3>{p.name}</h3><p>{money(p.price)}</p><div className="qty"><button onClick={()=>setCart(old=>old.map(x=>x.id===p.id?{...x,qty:Math.max(1,x.qty-1)}:x))}>−</button><span>{p.qty}</span><button onClick={()=>setCart(old=>old.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x))}>＋</button><button className="remove" onClick={()=>setCart(old=>old.filter(x=>x.id!==p.id))}>REMOVE</button></div></div></div>)}</div><div className="drawer-total"><div><span>SUBTOTAL</span><b>{money(total)}</b></div>{!checkoutOpen ? <><small>Delivery fee: confirmed by store team after order.</small><button className="dark-button" onClick={()=>{setCheckoutOpen(true);setCheckoutMessage('')}}>PROCEED TO CHECKOUT ↗</button></> : <form id="qorveli-checkout-form" className="checkout-form" onSubmit={e=>{e.preventDefault();setPaymentDialog(true)}}><div className="checkout-title"><div><p className="eyebrow">SECURE CHECKOUT</p><h3>Delivery <i>details.</i></h3></div><span>01 / 02</span></div><div className="checkout-fields"><label>FULL NAME<input placeholder="________________________________" required value={checkout.name} onChange={e=>setCheckout({...checkout,name:e.target.value})}/></label><label>EMAIL<input type="email" placeholder="________________________________" required value={checkout.email} onChange={e=>setCheckout({...checkout,email:e.target.value})}/></label><label>PHONE NUMBER<input type="tel" placeholder="+92 3XX XXXXXXX" required value={checkout.phone} onChange={e=>setCheckout({...checkout,phone:e.target.value})}/></label><label>ADDRESS<input placeholder="________________________________" required value={checkout.address} onChange={e=>setCheckout({...checkout,address:e.target.value})}/></label><label>CITY<input placeholder="________________________________" required value={checkout.city} onChange={e=>setCheckout({...checkout,city:e.target.value})}/></label><label>COUNTRY<input placeholder="________________________________" required value={checkout.country} onChange={e=>setCheckout({...checkout,country:e.target.value})}/></label><label>POSTAL CODE<input placeholder="________________________________" required value={checkout.postalCode} onChange={e=>setCheckout({...checkout,postalCode:e.target.value})}/></label></div><div className="payment-heading"><span>02 / PAYMENT METHOD</span><small>SELECT YOUR PREFERRED METHOD</small></div><div className="payment-options"><button type="button" className={checkout.payment==='EasyPaisa'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'EasyPaisa'})}><span className="payment-icon">E</span><span><b>EasyPaisa</b><small>Online payment</small></span><i>{checkout.payment==='EasyPaisa'?'●':'○'}</i></button><button type="button" className={checkout.payment==='JazzCash'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'JazzCash'})}><span className="payment-icon">J</span><span><b>JazzCash</b><small>Online payment</small></span><i>{checkout.payment==='JazzCash'?'●':'○'}</i></button><button type="button" className={checkout.payment==='NayaPay'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'NayaPay'})}><span className="payment-icon">N</span><span><b>NayaPay</b><small>Online payment</small></span><i>{checkout.payment==='NayaPay'?'●':'○'}</i></button><button type="button" className={checkout.payment==='SadaPay'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'SadaPay'})}><span className="payment-icon">S</span><span><b>SadaPay</b><small>Online payment</small></span><i>{checkout.payment==='SadaPay'?'●':'○'}</i></button><button type="button" className={checkout.payment==='Bank transfer'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'Bank transfer'})}><span className="payment-icon">B</span><span><b>Bank transfer</b><small>Direct bank payment</small></span><i>{checkout.payment==='Bank transfer'?'●':'○'}</i></button><button type="button" className={checkout.payment==='Google Pay'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'Google Pay'})}><span className="payment-icon">G</span><span><b>Google Pay</b><small>Online payment</small></span><i>{checkout.payment==='Google Pay'?'●':'○'}</i></button><button type="button" className={checkout.payment==='Cash on delivery'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'Cash on delivery'})}><span className="payment-icon">₨</span><span><b>Cash on delivery</b><small>Pay when your order arrives</small></span><i>{checkout.payment==='Cash on delivery'?'●':'○'}</i></button></div><div className="checkout-order-total"><span>ORDER TOTAL</span><b>{money(total)}</b></div><button className="dark-button checkout-submit" disabled={checkoutBusy}>CONTINUE TO PAYMENT <span>↗</span></button><button type="button" className="checkout-back" onClick={()=>setCheckoutOpen(false)}>← BACK TO BAG</button>{checkoutMessage&&<p role="status">{checkoutMessage}</p>}</form>}</div></>}</aside></div>}
    {paymentDialog&&<div className="payment-modal-backdrop" onClick={()=>setPaymentDialog(false)}><section className="payment-modal" onClick={e=>e.stopPropagation()}><button className="payment-modal-close" onClick={()=>setPaymentDialog(false)}>×</button><p className="eyebrow">QORVÉLI / PAYMENT</p><h2>Complete your <i>payment.</i></h2><p className="payment-modal-method">Selected method: <b>{checkout.payment}</b></p>{checkout.payment==='Cash on delivery'?<><p className="payment-modal-copy">Your order total is <b>{money(total)}</b>. You will pay the delivery person when your parcel arrives.</p><button className="dark-button" disabled={checkoutBusy} onClick={()=>{setPaymentDialog(false);placeOrder({preventDefault:()=>{}})}}>{checkoutBusy?'PLACING ORDER...':'CONFIRM CASH ON DELIVERY ORDER'}</button></>:<><div className="payment-not-ready"><b>Online payment is not connected yet.</b><p>We need the merchant account and gateway credentials for EasyPaisa, JazzCash, NayaPay, SadaPay, Bank transfer and Google Pay. No payment has been taken and no order has been placed.</p></div><button className="dark-button" onClick={()=>setPaymentDialog(false)}>GO BACK</button></>}<small className="payment-modal-foot">Your order is only confirmed after a valid payment confirmation, or COD confirmation.</small></section></div>}
    {notice&&!drawer&&<div className="toast">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
  </div>;
}
