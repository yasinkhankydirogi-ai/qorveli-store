import React, { useMemo, useState } from 'react';

const products = [
  {id:1,name:'The Atelier Blazer',category:'Men',type:'Outerwear',price:18900,tag:'BESTSELLER',tone:'sand',image:'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=85'},
  {id:2,name:'Sculpted Everyday Shirt',category:'Men',type:'Shirts',price:7900,tag:'NEW ARRIVAL',tone:'stone',image:'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=900&q=85'},
  {id:3,name:'The Form Trousers',category:'Men',type:'Trousers',price:9900,tag:'SPECIAL OFFER',tone:'olive',image:'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=900&q=85'},
  {id:4,name:'Soft Structure Coat',category:'Women',type:'Outerwear',price:22900,tag:'LIMITED',tone:'cream',image:'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900&q=85'},
  {id:5,name:'Modern Classic Dress',category:'Women',type:'Dresses',price:14500,tag:'NEW ARRIVAL',tone:'rose',image:'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=900&q=85'},
  {id:6,name:'The Weekend Knit',category:'Women',type:'Knitwear',price:8900,tag:'SPECIAL OFFER',tone:'grey',image:'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=85'},
  {id:7,name:'Essential Overshirt',category:'Men',type:'Shirts',price:8500,tag:'',tone:'brown',image:'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900&q=85'},
  {id:8,name:'The Quiet Luxury Set',category:'Women',type:'Sets',price:17900,tag:'EDITOR’S PICK',tone:'ivory',image:'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?w=900&q=85'}
];
const money = n => 'Rs. ' + n.toLocaleString('en-PK');

export default function App() {
  const [gender,setGender] = useState('All');
  const [category,setCategory] = useState('All pieces');
  const [edit,setEdit] = useState('All edits');
  const [query,setQuery] = useState('');
  const [sort,setSort] = useState('featured');
  const [cart,setCart] = useState([]);
  const [wishlist,setWishlist] = useState([]);
  const [drawer,setDrawer] = useState(false);
  const [page,setPage] = useState('shop');
  const [mobileMenu,setMobileMenu] = useState(false);
  const [notice,setNotice] = useState('');

  const shown = useMemo(() => {
    let list = products.filter(p => (gender==='All' || p.category===gender) && (category==='All pieces' || p.type===category) && (edit==='All edits' || (edit==='New arrivals' && p.tag==='NEW ARRIVAL') || (edit==='Best sellers' && p.tag==='BESTSELLER') || (edit==='Special offers' && p.tag==='SPECIAL OFFER')) && (p.name.toLowerCase().includes(query.toLowerCase())));
    if(sort==='low') list=[...list].sort((a,b)=>a.price-b.price);
    if(sort==='high') list=[...list].sort((a,b)=>b.price-a.price);
    return list;
  },[gender,category,edit,query,sort]);
  const cartCount = cart.reduce((n,p)=>n+p.qty,0);
  const total = cart.reduce((n,p)=>n+p.price*p.qty,0);
  const add = p => {setCart(old=>{const found=old.find(x=>x.id===p.id);return found?old.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...old,{...p,qty:1}]});setNotice('Added to your bag');setDrawer(true);};
  const toggleWish = id => setWishlist(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  const categories = ['All pieces','Outerwear','Shirts','Trousers','Dresses','Knitwear','Sets'];

  return <div className="site">
    <div className="announcement">COMPLIMENTARY DELIVERY ON ORDERS OVER RS. 20,000 <span>✦</span> MADE TO MOVE WITH YOU</div>
    <header className="header">
      <button className="menu-button" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu">☰</button>
      <nav className={mobileMenu?'nav open':'nav'}>
        <button onClick={()=>{setGender('Men');setCategory('All pieces');setEdit('All edits');setPage('shop');setMobileMenu(false)}}>MEN</button>
        <button onClick={()=>{setGender('Women');setCategory('All pieces');setEdit('All edits');setPage('shop');setMobileMenu(false)}}>WOMEN</button>
        <button onClick={()=>{setGender('All');setCategory('All pieces');setEdit('All edits');setPage('shop');setMobileMenu(false)}}>COLLECTION</button>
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
    page==='admin' ? <main className="admin-page"><p className="eyebrow">STORE MANAGEMENT</p><h1>Admin <i>preview.</i></h1><p>This is a visual preview only. Secure admin sign-in, two authorised admin accounts, product database and order management must be connected before launch.</p><div className="admin-stats"><div><small>PRODUCTS IN DEMO</small><b>{products.length}</b></div><div><small>ITEMS IN BAG</small><b>{cartCount}</b></div><div><small>WISHLIST ITEMS</small><b>{wishlist.length}</b></div></div><button className="dark-button" onClick={()=>setPage('shop')}>RETURN TO STORE</button></main> :
    <>
      <section className="hero">
        <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=2000&q=90" alt="Modern fashion editorial" />
        <div className="hero-shade"></div>
        <div className="hero-copy"><p className="eyebrow light">THE NEW SEASON · 01 / 26</p><h1>Less, but<br/><i>better.</i></h1><p>Considered pieces. Confident presence.<br/>A wardrobe that feels like you.</p><button className="light-button" onClick={()=>{setGender('All');document.getElementById('collection').scrollIntoView({behavior:'smooth'})}}>DISCOVER THE COLLECTION <span>↗</span></button></div>
        <div className="hero-index">01 — 03</div>
      </section>
      <section className="intro-strip"><span>DESIGNED WITH INTENTION</span><b>✳</b><span>MADE FOR EVERY DAY</span><b>✳</b><span>DEFINED BY YOU</span></section>
      <section className="collection section" id="collection">
        <div className="section-heading"><div><p className="eyebrow">THE QORVÉLI EDIT</p><h2>Find your <i>form.</i></h2></div><p className="section-note">A considered edit of modern essentials<br/>and pieces worth keeping.</p></div>
        <div className="toolbar">
          <div className="gender-tabs">{['All','Men','Women'].map(x=><button className={gender===x?'active':''} onClick={()=>{setGender(x);setCategory('All pieces')}} key={x}>{x==='All'?'ALL':x.toUpperCase()}</button>)}</div>
          <div className="tools-right"><input id="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search pieces..." /><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>
        </div>
        <div className="edit-filters">{['All edits','New arrivals','Best sellers','Special offers'].map(x=><button className={edit===x?'selected':''} key={x} onClick={()=>setEdit(x)}>{x.toUpperCase()}</button>)}</div><div className="category-row">{categories.map(c=><button className={category===c?'selected':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
        <div className="product-grid">{shown.map(p=><article className="product" key={p.id}><div className="product-image"><img src={p.image} alt={p.name} loading="lazy"/>{p.tag&&<span className="product-tag">{p.tag}</span>}<button className={wishlist.includes(p.id)?'wish active':'wish'} onClick={()=>toggleWish(p.id)} aria-label="Toggle wishlist">{wishlist.includes(p.id)?'♥':'♡'}</button><button className="quick-add" onClick={()=>add(p)}>ADD TO BAG <span>＋</span></button></div><div className="product-meta"><div><h3>{p.name}</h3><p>{p.category} · {p.type}</p></div><strong>{money(p.price)}</strong></div></article>)}</div>
        {shown.length===0&&<div className="empty">No pieces found. Try another search.</div>}
        <div className="center-action"><span>SHOWING {shown.length} OF {products.length} PIECES</span><button className="outline-button" onClick={()=>{setGender('All');setCategory('All pieces');setEdit('All edits');setQuery('')}}>VIEW ALL PIECES ↗</button></div>
      </section>
      <section className="campaign" id="story"><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1800&q=90" alt="Qorveli seasonal editorial"/><div className="campaign-copy"><p className="eyebrow light">A POINT OF VIEW</p><h2>Wear what<br/><i>moves you.</i></h2><p>Personal style is never about more.<br/>It is about knowing what matters.</p><button className="light-button" onClick={()=>{setGender('All');document.getElementById('collection').scrollIntoView({behavior:'smooth'})}}>EXPLORE THE EDIT ↗</button></div></section>
      <section className="values"><div><span>01 /</span><h3>Thoughtful<br/>design</h3><p>Clean lines. Considered details. Nothing without purpose.</p></div><div><span>02 /</span><h3>Everyday<br/>confidence</h3><p>Pieces that work with your life, not against it.</p></div><div><span>03 /</span><h3>Beyond<br/>the moment</h3><p>A modern wardrobe built around lasting style.</p></div></section>
      <section className="newsletter"><p className="eyebrow">A NOTE FROM QORVÉLI</p><h2>Stay in the <i>know.</i></h2><p>New collections, considered stories and first access.</p><form onSubmit={e=>{e.preventDefault();setNotice('Thank you. Newsletter signup will activate with the store backend.')}}><input type="email" placeholder="Your email address" required/><button>SUBSCRIBE ↗</button></form></section>
    </>}
    <footer className="footer"><div className="footer-top"><div className="footer-brand"><div className="wordmark-static">QORVÉLI</div><p>STYLE WITHOUT LIMITS.</p></div><div><b>EXPLORE</b><a href="#collection">New arrivals</a><a href="#collection">Men</a><a href="#collection">Women</a></div><div><b>CLIENT CARE</b><a href="#footer">Shipping & returns</a><a href="#footer">Size guide</a><a href="#footer">Contact</a></div><div><b>FOLLOW THE JOURNEY</b><a href="#footer">Instagram ↗</a><a href="#footer">Pinterest ↗</a></div></div><div className="footer-bottom"><span>© 2026 QORVÉLI. ALL RIGHTS RESERVED.</span><span>MADE FOR YOUR OWN KIND OF STYLE.</span><button onClick={()=>setPage('admin')}>ADMIN PREVIEW</button></div></footer>

    {drawer&&<div className="overlay" onClick={()=>setDrawer(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your bag <i>({cartCount})</i></h2></div><button onClick={()=>setDrawer(false)}>✕</button></div>{notice&&<p className="notice">{notice}</p>}{cart.length===0?<div className="empty-bag"><p>Your bag is waiting for something considered.</p><button className="dark-button" onClick={()=>setDrawer(false)}>CONTINUE SHOPPING</button></div>:<><div className="cart-items">{cart.map(p=><div className="cart-item" key={p.id}><img src={p.image} alt={p.name}/><div><h3>{p.name}</h3><p>{money(p.price)}</p><div className="qty"><button onClick={()=>setCart(old=>old.map(x=>x.id===p.id?{...x,qty:Math.max(1,x.qty-1)}:x))}>−</button><span>{p.qty}</span><button onClick={()=>setCart(old=>old.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x))}>＋</button><button className="remove" onClick={()=>setCart(old=>old.filter(x=>x.id!==p.id))}>REMOVE</button></div></div></div>)}</div><div className="drawer-total"><div><span>SUBTOTAL</span><b>{money(total)}</b></div><small>Delivery and payment options are confirmed at checkout.</small><button className="dark-button" onClick={()=>setNotice('Checkout is a demo. Secure checkout and payment gateway are not connected yet.')}>PROCEED TO CHECKOUT ↗</button></div></>}</aside></div>}
    {notice&&!drawer&&<div className="toast">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
  </div>;
}