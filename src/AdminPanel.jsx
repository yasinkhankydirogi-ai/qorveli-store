import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';
import './admin.css';

const money = n => 'Rs. ' + Number(n || 0).toLocaleString('en-PK');
const slugify = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
const SUPER_ADMIN_EMAILS = ['yasinkhankydirogi@gmail.com', 'talhabadshah04@gmail.com'];

export default function AdminPanel({ onStorefront }) {
  const [session,setSession]=useState(null), [profile,setProfile]=useState(null);
  const [email,setEmail]=useState(''), [password,setPassword]=useState(''), [fullName,setFullName]=useState('');
  const [mode,setMode]=useState('login'), [message,setMessage]=useState(''), [busy,setBusy]=useState(false);
  const [tab,setTab]=useState('Overview'), [products,setProducts]=useState([]), [categories,setCategories]=useState([]), [orders,setOrders]=useState([]);
  const [editing,setEditing]=useState(null), [form,setForm]=useState({name:'',description:'',price:'',gender:'Unisex',category_id:'',status:'draft',featured:false});
  const [image,setImage]=useState(null), [stock,setStock]=useState('0');

  useEffect(()=>{supabase.auth.getSession().then(({data})=>setSession(data.session));const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe();},[]);
  useEffect(()=>{if(session) loadProfile();},[session]);
  async function loadProfile(){
    const {data,error}=await supabase.from('profiles').select('*').eq('id',session.user.id).single();
    if(error){setProfile(null);setMessage('Admin profile verify nahi ho saka. Dobara sign in karein.');await supabase.auth.signOut();return;}
    const signedInEmail = (session.user.email || '').trim().toLowerCase();
    if(data.role!=='super_admin' || !SUPER_ADMIN_EMAILS.includes(signedInEmail) || (data.email || '').trim().toLowerCase() !== signedInEmail){
      setProfile(null);
      await supabase.auth.signOut();
      setMessage('Is account ko admin access nahi mila. Sirf approved Super Admin accounts allowed hain.');
      return;
    }
    setProfile(data);
    loadData();
  }
  async function loadData(){
    const [p,c,o]=await Promise.all([
      supabase.from('products').select('*,categories(name),product_variants(stock)').order('created_at',{ascending:false}),
      supabase.from('categories').select('*').order('name'),
      supabase.from('orders').select('*,order_items(id,product_name,size,color,unit_price,quantity)').order('created_at',{ascending:false}).limit(100)
    ]);
    if(!p.error)setProducts(p.data||[]);else setMessage(p.error.message);
    if(!c.error)setCategories(c.data||[]);
    if(!o.error)setOrders(o.data||[]);
  }
  async function authenticate(e){
    e.preventDefault();setBusy(true);setMessage('');
    const normalizedEmail = email.trim().toLowerCase();
    if(mode==='signup' && !SUPER_ADMIN_EMAILS.includes(normalizedEmail)){
      setBusy(false);
      setMessage('Admin account sirf approved Super Admin email addresses se ban sakta hai.');
      return;
    }
    const result=mode==='login'
      ? await supabase.auth.signInWithPassword({email:normalizedEmail,password})
      : await supabase.auth.signUp({email:email.trim().toLowerCase(),password,options:{data:{full_name:fullName}}});
    setBusy(false);
    if(result.error)setMessage(result.error.message);
    else if(mode==='signup'&&!result.data.session)setMessage('Confirmation email bhej di gayi hai. Email confirm karke login karein.');
    else setMessage('Account request successful. Access verification ho rahi hai.');
  }
  async function saveProduct(e){
    e.preventDefault();setBusy(true);setMessage('');
    const base={...form,name:form.name.trim(),slug:slugify(form.name),price:Number(form.price),category_id:form.category_id||null,updated_at:new Date().toISOString()};
    let result=editing
      ? await supabase.from('products').update(base).eq('id',editing.id).select().single()
      : await supabase.from('products').insert(base).select().single();
    if(result.error){setMessage(result.error.message);setBusy(false);return;}
    const id=result.data.id;
    if(image){
      const ext=image.name.split('.').pop().toLowerCase(), path=id+'/'+Date.now()+'.'+ext;
      const uploaded=await supabase.storage.from('qorveli-products').upload(path,image,{upsert:true});
      if(uploaded.error){setMessage('Product save ho gaya, image upload error: '+uploaded.error.message);setBusy(false);await loadData();return;}
      const img=await supabase.from('product_images').insert({product_id:id,storage_path:path,alt_text:form.name});
      if(img.error)setMessage(img.error.message);
    }
    const variant=await supabase.from('product_variants').upsert({product_id:id,size:'One size',color:'Default',stock:Number(stock)}, {onConflict:'product_id,size,color'});
    if(variant.error)setMessage(variant.error.message);
    setBusy(false);setEditing(null);setImage(null);setForm({name:'',description:'',price:'',gender:'Unisex',category_id:'',status:'draft',featured:false});await loadData();
  }
  function startEdit(p){setEditing(p);setForm({name:p.name,description:p.description||'',price:String(p.price),gender:p.gender,category_id:p.category_id||'',status:p.status,featured:p.featured});setStock(String((p.product_variants||[]).reduce((n,v)=>n+v.stock,0)));setImage(null);setTab('Products');}
  async function deleteProduct(p){if(!confirm('Is product ko permanently delete karna hai?'))return;const {error}=await supabase.from('products').delete().eq('id',p.id);if(error)setMessage(error.message);else loadData();}
  async function updateOrder(id,field,value){const {error}=await supabase.from('orders').update({[field]:value}).eq('id',id);if(error)setMessage(error.message);else loadData();}
  async function addCategory(){const name=prompt('Category ka naam:');if(!name?.trim())return;const {error}=await supabase.from('categories').insert({name:name.trim(),slug:slugify(name)});if(error)setMessage(error.message);else loadData();}
  const revenue=useMemo(()=>orders.filter(o=>o.payment_status==='paid').reduce((n,o)=>n+Number(o.total),0),[orders]);
  if(!session)return <main className="q-admin-auth"><button className="qa-back" onClick={onStorefront}>← BACK TO STOREFRONT</button><section className="qa-auth-card"><div className="qa-mark">QORVÉLI <small>SECURE COMMERCE</small></div><p className="qa-kicker">PRIVATE ADMIN ACCESS</p><h1>{mode==='login'?'Welcome back.':'Create your admin account.'}</h1><p className="qa-sub">Sign in with one of the two approved Super Admin email addresses.</p><form onSubmit={authenticate}>{mode==='signup'&&<label>FULL NAME<input value={fullName} onChange={e=>setFullName(e.target.value)} required/></label>}<label>EMAIL ADDRESS<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>PASSWORD<input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required/></label><button disabled={busy}>{busy?'PLEASE WAIT':mode==='login'?'SIGN IN ↗':'CREATE ACCOUNT ↗'}</button></form><button className="qa-mode" onClick={()=>{setMode(mode==='login'?'signup':'login');setMessage('')}}>{mode==='login'?'First time? Create your account':'Already registered? Sign in'}</button>{message&&<p className="qa-message">{message}</p>}</section></main>;
  if(!profile)return <main className="q-admin-auth"><section className="qa-auth-card"><div className="qa-mark">QORVÉLI</div><h1>Verifying access...</h1><p className="qa-sub">{message||'Secure profile check in progress.'}</p></section></main>;
  return <main className="q-admin"><aside className="qa-sidebar"><div className="qa-mark">QORVÉLI<small>COMMERCE ADMIN</small></div><span className="qa-nav-label">WORKSPACE</span>{['Overview','Products','Categories','Orders','Customers'].map(x=><button className={tab===x?'active':''} onClick={()=>{setTab(x);setEditing(null)}} key={x}>{x}</button>)}<div className="qa-side-bottom"><small>{profile.email}</small><button onClick={onStorefront}>VIEW STOREFRONT ↗</button><button onClick={()=>supabase.auth.signOut()}>SIGN OUT</button></div></aside><section className="qa-main"><header className="qa-header"><div><p className="qa-kicker">QORVÉLI / CONTROL ROOM</p><h1>{tab}</h1></div><span className="qa-role">● SUPER ADMIN</span></header>
  {message&&<p className="qa-message">{message}<button onClick={()=>setMessage('')}>×</button></p>}
  {tab==='Overview'&&<><div className="qa-welcome"><small>STORE OPERATIONS</small><h2>Good to have you<br/><i>back in control.</i></h2><p>Manage products, stock, customers and orders from one place.</p></div><div className="qa-stats"><div><small>PRODUCTS</small><b>{products.length}</b></div><div><small>ORDERS</small><b>{orders.length}</b></div><div><small>PAID REVENUE</small><b>{money(revenue)}</b></div><div><small>LOW STOCK</small><b>{products.filter(p=>(p.product_variants||[]).reduce((n,v)=>n+v.stock,0)<5).length}</b></div></div><div className="qa-panel"><h3>Recent orders</h3>{orders.slice(0,5).map(o=><div className="qa-row" key={o.id}><span>#{o.order_number} · {o.customer_name}<small>{new Date(o.created_at).toLocaleDateString()}</small></span><b>{money(o.total)}</b><em>{o.order_status}</em></div>)}{orders.length===0&&<p className="qa-empty">Abhi koi order nahi hai.</p>}</div></>}
  {tab==='Products'&&<><div className="qa-toolbar"><p>Products, prices, status aur stock manage karein.</p><button onClick={()=>{setEditing(null);setForm({name:'',description:'',price:'',gender:'Unisex',category_id:'',status:'draft',featured:false});setStock('0')}}>＋ ADD PRODUCT</button></div><form className="qa-product-form" onSubmit={saveProduct}><h3>{editing?'Edit product':'Add a product'}</h3><div className="qa-form-grid"><label>PRODUCT NAME<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label><label>PRICE (PKR)<input type="number" min="0" step="1" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required/></label><label>GENDER<select value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option>Unisex</option><option>Men</option><option>Women</option></select></label><label>CATEGORY<select value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})}><option value="">No category</option>{categories.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label>STATUS<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option></select></label><label>INITIAL STOCK<input type="number" min="0" value={stock} onChange={e=>setStock(e.target.value)}/></label><label className="qa-wide">DESCRIPTION<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label className="qa-wide">PRODUCT IMAGE<input type="file" accept="image/*" onChange={e=>setImage(e.target.files?.[0]||null)}/></label><label className="qa-check"><input type="checkbox" checked={form.featured} onChange={e=>setForm({...form,featured:e.target.checked})}/> FEATURED PRODUCT</label></div><div className="qa-form-actions"><button disabled={busy}>{busy?'SAVING...':editing?'SAVE CHANGES':'SAVE PRODUCT'}</button>{editing&&<button type="button" className="qa-cancel" onClick={()=>setEditing(null)}>CANCEL</button>}</div></form><div className="qa-panel"><h3>All products ({products.length})</h3>{products.map(p=><div className="qa-row" key={p.id}><span>{p.name}<small>{p.gender} · {p.categories?.name||'Uncategorised'} · {(p.product_variants||[]).reduce((n,v)=>n+v.stock,0)} in stock</small></span><b>{money(p.price)}</b><em>{p.status}</em><button onClick={()=>startEdit(p)}>EDIT</button><button className="qa-danger" onClick={()=>deleteProduct(p)}>DELETE</button></div>)}</div></>}
  {tab==='Categories'&&<div className="qa-panel"><div className="qa-panel-title"><h3>Store categories</h3><button onClick={addCategory}>＋ ADD CATEGORY</button></div>{categories.map(c=><div className="qa-row" key={c.id}><span>{c.name}<small>/{c.slug}</small></span></div>)}</div>}
  {tab==='Orders'&&<div className="qa-panel"><h3>Order management</h3>{orders.map(o=><article className="qa-order" key={o.id}><div className="qa-order-summary"><b>#{o.order_number} · {o.customer_name}</b><small>{o.customer_email} · {o.phone} · {money(o.total)}</small><small>{o.payment_method} · {new Date(o.created_at).toLocaleString()}</small></div><div className="qa-order-address"><b>DELIVERY ADDRESS</b><small>{[o.shipping_address?.address,o.shipping_address?.city,o.shipping_address?.country,o.shipping_address?.postal_code].filter(Boolean).join(', ')||'No address saved'}</small></div><div className="qa-order-items"><b>ORDER ITEMS</b>{(o.order_items||[]).map(item=><small key={item.id}>{item.product_name} · {item.size||'Standard'} · Qty {item.quantity} · {money(item.unit_price*item.quantity)}</small>)}{!o.order_items?.length&&<small>Item details unavailable</small>}</div><div className="qa-order-controls"><label>ORDER STATUS<select value={o.order_status} onChange={e=>updateOrder(o.id,'order_status',e.target.value)}>{['pending','confirmed','processing','shipped','delivered','cancelled','refunded'].map(x=><option key={x}>{x}</option>)}</select></label><label>PAYMENT STATUS<select value={o.payment_status} onChange={e=>updateOrder(o.id,'payment_status',e.target.value)}>{['pending','paid','failed','refunded'].map(x=><option key={x}>{x}</option>)}</select></label></div></article>)}{orders.length===0&&<p className="qa-empty">Abhi koi order receive nahi hua.</p>}</div>}
  {tab==='Customers'&&<div className="qa-panel"><h3>Customer accounts</h3><p className="qa-empty">Customer directory will populate as customer accounts are registered.</p></div>}
  </section></main>;
}
