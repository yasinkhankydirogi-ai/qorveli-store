import React, { useEffect, useMemo, useRef, useState } from 'react';
import AdminPanel from './AdminPanel.jsx';
import { supabase } from './supabase';

const products = [
{id:1,name:'The Atelier Blazer',category:'Men',type:'Outerwear',price:18900,tag:'BESTSELLER',tone:'sand',image:'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=85'},
{id:2,name:'Sculpted Everyday Shirt',category:'Men',type:'Shirts',price:7900,tag:'NEW ARRIVAL',tone:'stone',image:'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=900&q=85'},
{id:3,name:'The Form Trousers',category:'Men',type:'Trousers',price:9900,tag:'SPECIAL OFFER',tone:'olive',image:'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=900&q=85'},
{id:7,name:'Essential Overshirt',category:'Men',type:'Shirts',price:8500,tag:'',tone:'brown',image:'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900&q=85'}
];
// Fill these with your real links / details. Empty ones show "coming soon" to visitors.
const SOCIAL = { instagram:'', whatsapp:'', messenger:'', tiktok:'', facebook:'' };
const CONTACT = { address:'', email:'', phone:'', whatsapp:'' };
// Add real customer reviews here to show the 'What shoppers say' strip: {name:'...', text:'...'}
const REVIEWS = [];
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
.season-product{position:relative}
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

/* QORVÉLI / So-Kamal-style layout: top bar, header, nav, mega menu */
.topbar{background:#111;color:#fff;text-align:center;font-size:10px;letter-spacing:2px;height:30px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.topbar span{animation:tbIn .6s ease}
@keyframes tbIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.qhead{position:sticky;top:0;z-index:60;background:#fff;border-bottom:1px solid #ece8df}
.qh-main{display:grid;grid-template-columns:1fr minmax(240px,520px) 1fr;align-items:center;gap:20px;padding:12px 4%}
.qh-logo{justify-self:start;background:none;border:0;cursor:pointer;font:500 clamp(22px,2.6vw,32px)/1 'Playfair Display',serif;letter-spacing:.14em;color:#171614;padding:0}
.qh-search{position:relative;display:block}
.qh-search input{width:100%;box-sizing:border-box;border:1px solid #d9d4c8;background:#fff;padding:11px 40px 11px 16px;font-size:12px;border-radius:2px;outline:0;transition:border-color .25s}
.qh-search input:focus{border-color:#171614}
.qh-search svg{position:absolute;right:14px;top:50%;transform:translateY(-50%);color:#555;pointer-events:none}
.qh-actions{justify-self:end;display:flex;gap:6px}
.qh-actions button{position:relative;background:none;border:0;cursor:pointer;color:#171614;padding:8px;display:grid;place-items:center}
.qh-actions i{position:absolute;top:1px;right:0;min-width:15px;height:15px;border-radius:8px;background:#171614;color:#fff;font:600 9px/15px 'DM Sans',sans-serif;text-align:center;font-style:normal}
.qh-burger{display:none;background:none;border:0;font-size:22px;cursor:pointer}
.qnav ul{list-style:none;margin:0;padding:0 4%;display:flex;justify-content:center;gap:clamp(14px,2.4vw,40px);flex-wrap:wrap}
.qnav-item{padding:6px 0 12px}
.qnav-link{position:relative;background:none;border:0;cursor:pointer;color:#24221e;font:500 11px 'DM Sans',sans-serif;letter-spacing:1.4px;padding:10px 2px;text-decoration:none;display:inline-block}
.qnav-link::after{content:"";position:absolute;left:0;right:0;bottom:4px;height:1px;background:#171614;transform:scaleX(0);transition:transform .3s}
.qnav-item:hover .qnav-link::after{transform:scaleX(1)}
.qbadge{position:absolute;top:-4px;right:-14px;font-style:normal;font-size:7px;letter-spacing:.4px;color:#fff;padding:2px 5px;border-radius:2px;white-space:nowrap}
.qbadge.new{background:#1fa463}.qbadge.sale{background:#d4202c}
.qmega{position:absolute;left:0;right:0;top:100%;margin:0 auto;width:min(720px,92vw);background:#fff;box-shadow:0 18px 40px rgba(0,0,0,.12);display:grid;grid-template-columns:1fr 220px;gap:24px;padding:26px 30px;opacity:0;visibility:hidden;transform:translateY(8px);transition:opacity .25s,transform .25s,visibility .25s;z-index:5}
.qnav-item:hover .qmega,.qnav-item:focus-within .qmega{opacity:1;visibility:visible;transform:none}
.qmega ul{display:grid;gap:4px;align-content:start;padding:0;justify-content:start}
.qmega li button{background:none;border:0;cursor:pointer;text-align:left;padding:6px 0;font-size:12px;color:#444;transition:color .2s,padding .2s}
.qmega li button:hover{color:#000;padding-left:6px}
.qmega img{width:100%;height:230px;object-fit:cover;background:#e8e4da}
@media(max-width:860px){
 .qh-main{grid-template-columns:auto 1fr auto;gap:10px;padding:10px 4%}
 .qh-burger{display:block}.qh-logo{justify-self:center}
 .qh-search{grid-column:1/-1;grid-row:2}
 .qnav{display:none}.qnav.open{display:block}
 .qnav ul{flex-direction:column;gap:0;padding:0 4% 10px}.qnav-item{padding:0;border-top:1px solid #f0ece4}.qmega{display:none}
 .qnav-link{padding:14px 2px;width:100%;text-align:left}.qbadge{position:static;margin-left:8px}
}
/* product cards: hover zoom + actions */
.season-banner{flex:0 0 clamp(300px,36vw,520px);height:clamp(320px,40vw,500px);position:relative;border:0;padding:0;cursor:pointer;overflow:hidden;background:#e8e4da}
.season-banner img{width:100%;height:100%;object-fit:cover;pointer-events:none;transition:transform .9s cubic-bezier(.2,.7,.2,1)}
.season-banner:hover img{transform:scale(1.05)}
.sb-label{position:absolute;left:5%;bottom:8%;background:#111;color:#fff;font:600 12px 'DM Sans',sans-serif;letter-spacing:2.5px;padding:12px 20px}
.sp-media{position:relative;height:clamp(320px,40vw,500px);overflow:hidden;background:#e8e4da}
.sp-open{display:block;width:100%;height:100%;border:0;padding:0;cursor:pointer;background:none}
.sp-open img{width:100%;height:100%;object-fit:cover;pointer-events:none;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.season-product:hover .sp-open img{transform:scale(1.09)}
.sp-tag{position:absolute;top:12px;right:12px;background:#d4202c;color:#fff;font-size:8px;letter-spacing:1px;padding:4px 7px;border-radius:2px;pointer-events:none}
.sp-actions{position:absolute;left:0;right:0;bottom:16px;display:grid;gap:8px;justify-items:center;opacity:0;transform:translateY(12px);transition:opacity .3s,transform .3s}
.season-product:hover .sp-actions{opacity:1;transform:none}
.sp-btn{display:inline-flex;align-items:center;justify-content:center;background:#111;color:#fff;border:0;cursor:pointer;font:600 10px 'DM Sans',sans-serif;letter-spacing:1.6px;height:36px;min-width:132px;padding:0 18px;border-radius:2px;transition:background .25s}
.sp-btn:hover{background:#000}
.sp-btn .ic{width:0;opacity:0;margin-right:0;transition:width .3s,opacity .3s,margin .3s}
.sp-btn:hover .ic{width:15px;opacity:1;margin-right:8px}
.sp-meta{display:flex;justify-content:space-between;gap:10px;padding-top:14px;font-size:11px;letter-spacing:.3px}
.sp-meta b{font-weight:600}
@media(hover:none){.sp-actions{opacity:1;transform:none}.sp-btn{height:32px;min-width:110px;font-size:9px}}
/* quick view window */
.qv-back{position:fixed;inset:0;z-index:300;background:rgba(10,10,9,.55);display:grid;place-items:center;padding:16px;animation:introFade .25s ease forwards;opacity:0}
.qv{position:relative;display:grid;grid-template-columns:minmax(220px,1fr) 1fr;width:min(820px,96vw);max-height:92vh;overflow:auto;background:#fff}
.qv-close{position:absolute;top:8px;right:12px;background:none;border:0;font-size:28px;cursor:pointer;z-index:2;line-height:1}
.qv-img{background:#e8e4da;min-height:360px}.qv-img img{width:100%;height:100%;object-fit:cover;display:block}
.qv-info{padding:34px 30px;display:flex;flex-direction:column;gap:8px}
.qv-info h3{font:500 22px/1.2 'Playfair Display',serif;margin:0 30px 0 0}
.qv-info strong{font-size:16px;color:#b3261e}.qv-info small{font-size:10px;color:#777}
.qv-label{font-size:10px;letter-spacing:1.6px;margin-top:12px;color:#444}
.qv-opts{display:flex;gap:8px;flex-wrap:wrap}
.qv-opts button{border:1px solid #cfcabf;background:#fff;padding:8px 14px;font-size:11px;cursor:pointer;border-radius:2px}
.qv-opts button.on{background:#111;color:#fff;border-color:#111}
.qv-buy{display:flex;gap:10px;margin-top:16px}
.qv-qty{display:flex;align-items:center;border:1px solid #cfcabf}.qv-qty button{width:32px;height:42px;border:0;background:none;cursor:pointer;font-size:15px}.qv-qty span{min-width:26px;text-align:center;font-size:13px}
.qv-add{flex:1;background:#111;color:#fff;border:0;font:600 11px 'DM Sans',sans-serif;letter-spacing:2px;cursor:pointer;transition:background .25s}.qv-add:hover{background:#000}
.qv-note{font-size:11px;color:#2d7a4f;background:#eaf6ef;padding:9px 12px;margin:10px 0 0}
.qv-link{align-self:flex-start;background:none;border:0;border-bottom:1px solid #111;font-size:10px;letter-spacing:1.6px;padding:2px 0;cursor:pointer;margin-top:6px}
@media(max-width:620px){.qv{grid-template-columns:1fr}.qv-img{min-height:260px;max-height:300px}}
/* chat widget */
.chatw{position:fixed;left:14px;bottom:18px;z-index:80;display:flex;flex-direction:column;align-items:flex-start;gap:10px}
.chatw-list{display:flex;flex-direction:column;gap:8px;opacity:0;transform:translateY(10px);pointer-events:none;transition:opacity .25s,transform .25s}
.chatw.open .chatw-list{opacity:1;transform:none;pointer-events:auto}
.chatw-list button{width:40px;height:40px;border-radius:50%;border:0;color:#fff;font:700 11px 'DM Sans',sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.25);transition:transform .2s}
.chatw-list button:hover{transform:scale(1.1)}
.chatw-main{display:flex;align-items:center;gap:8px;background:#b8a78e;color:#111;border:0;border-radius:24px;padding:12px 16px;font:700 10px 'DM Sans',sans-serif;letter-spacing:1.4px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25)}
@media(max-width:620px){.chatw-main span{display:none}.chatw-main{padding:13px;border-radius:50%}}
/* style gallery + footer */
.qstyled{background:#fbf6e3;padding:clamp(40px,6vw,70px) 4%;text-align:center}
.qstyled h2{font:500 clamp(22px,3vw,32px)/1 'Playfair Display',serif;letter-spacing:.12em;margin:0}
.qstyled p{font-size:11px;color:#777;margin:8px 0 28px;letter-spacing:1px}
.qstyled-row{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;justify-content:flex-start;padding-bottom:6px}
.qstyled-row::-webkit-scrollbar{display:none}
.qstyled-row button{flex:0 0 clamp(170px,19vw,230px);background:none;border:0;padding:0;cursor:pointer;scroll-snap-align:start;text-align:center}
.qstyled-row img{width:100%;aspect-ratio:3/4;object-fit:cover;background:#e8e4da;display:block;transition:transform .5s}
.qstyled-row button:hover img{transform:scale(1.03)}
.qstyled-row b{display:block;margin-top:12px;font-size:12px}.qstyled-row small{font-size:10px;color:#777}
@media(min-width:1000px){.qstyled-row{justify-content:center}}
.qfoot{background:#fff;color:#24221e;padding:clamp(40px,5vw,64px) 4% 18px;border-top:1px solid #ece8df}
.qfoot-grid{display:grid;grid-template-columns:1.3fr 1fr 1fr 1.6fr;gap:clamp(20px,4vw,56px)}
.qfoot h4{font:600 11px 'DM Sans',sans-serif;letter-spacing:1.6px;margin:0 0 16px}
.qfoot p,.qfoot a,.qfoot-grid>div>button{display:block;font-size:11px;line-height:1.7;color:#555;margin:0 0 8px;text-decoration:none;background:none;border:0;padding:0;text-align:left;cursor:pointer}
.qfoot a:hover,.qfoot-grid>div>button:hover{color:#000}
.qfoot-news{display:flex;margin-bottom:16px}
.qfoot-news input{flex:1;min-width:0;border:1px solid #cfcabf;border-right:0;padding:11px 12px;font-size:11px;outline:0}
.qfoot-news button{background:#111;color:#fff;border:0;padding:0 20px;font-size:11px;cursor:pointer}
.qfoot-social{display:flex;gap:8px;margin-bottom:16px}
.qfoot-social button{width:30px;height:30px;border-radius:50%;border:1px solid #cfcabf;background:none;font:600 9px 'DM Sans',sans-serif;cursor:pointer;color:#333}.qfoot-social button:hover{background:#111;color:#fff;border-color:#111}
.qfoot-pay{display:flex;flex-wrap:wrap;gap:6px}.qfoot-pay span{border:1px solid #e3dfd5;padding:4px 8px;font-size:9px;letter-spacing:.6px;color:#555;border-radius:2px}
.qfoot-bottom{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:34px;padding-top:16px;border-top:1px solid #ece8df;font-size:10px;color:#777}
.qfoot-bottom button{background:none;border:0;font-size:9px;letter-spacing:1.4px;color:#999;cursor:pointer}
@media(max-width:860px){.qfoot-grid{grid-template-columns:1fr 1fr}}
@media(max-width:520px){.qfoot-grid{grid-template-columns:1fr}}

/* QORVÉLI / TIK 1: ink-smoke opening */
.smk{position:fixed;inset:0;z-index:9999;background:#050507;color:#f4f1ea;display:grid;place-items:center;overflow:hidden;transition:transform 1s cubic-bezier(.77,0,.18,1)}
.smk-exit{transform:translateY(-100%)}
.smk-clouds{position:absolute;inset:0;pointer-events:none}
.cloud{position:absolute;width:56vmax;height:38vmax;border-radius:50%;filter:blur(70px);opacity:.62;mix-blend-mode:screen;translate:calc(var(--mx,0) * 90px) calc(var(--my,0) * 90px);animation:cloudDrift 16s ease-in-out infinite alternate}
.cloud.c1{top:-14%;left:-12%;background:radial-gradient(circle,#7b3fe4,transparent 68%)}
.cloud.c2{top:-18%;right:-12%;background:radial-gradient(circle,#2fd37a,transparent 68%);animation-duration:20s;animation-delay:-4s}
.cloud.c3{bottom:-20%;left:16%;background:radial-gradient(circle,#e84c9c,transparent 68%);animation-duration:18s;animation-delay:-8s}
.cloud.c4{bottom:-14%;right:-8%;background:radial-gradient(circle,#20b2c8,transparent 68%);animation-duration:22s;animation-delay:-2s}
.cloud.c5{top:28%;left:34%;opacity:.3;background:radial-gradient(circle,#e0a43a,transparent 68%);animation-duration:24s}
.cloud.c6{top:44%;left:-16%;opacity:.4;background:radial-gradient(circle,#b9b9b9,transparent 68%);animation-duration:19s;animation-delay:-10s}
@keyframes cloudDrift{0%{transform:translate(0,0) rotate(0) scale(1)}100%{transform:translate(9vw,6vh) rotate(28deg) scale(1.18)}}
.smk-copy{position:relative;text-align:center;padding:0 5%;max-width:1100px}
.smk-eyebrow{font-size:10px;letter-spacing:4px;color:#a8d58a;margin:0 0 26px;opacity:0;animation:introFade .9s ease .2s forwards}
.smk h1{font:500 clamp(44px,8.6vw,126px)/1 'Playfair Display',serif;letter-spacing:-.03em;margin:0}
.smk h1 span{display:block;overflow:hidden;padding:.04em 0}
.smk h1 b{display:block;font-weight:500;transform:translateY(112%);animation:introRise 1.1s cubic-bezier(.2,.8,.2,1) .35s forwards}
.smk h1 span:nth-child(2) b{animation-delay:.55s}
.smk h1 em{font-style:italic;color:#a8d58a}
.smk-sub{font-size:13px;line-height:1.7;color:#cfcabf;margin:26px 0 34px;opacity:0;animation:introFade .9s ease 1.3s forwards}
.smk-cta{display:flex;gap:22px;justify-content:center;align-items:center;flex-wrap:wrap;opacity:0;animation:introFade .9s ease 1.7s forwards}
.smk-cta button{cursor:pointer;font:600 11px 'DM Sans',sans-serif;letter-spacing:2.4px;color:#e9f5de;background:rgba(168,213,138,.12);border:1px solid rgba(255,255,255,.3);padding:16px 28px;transition:background .3s}
.smk-cta button:hover{background:rgba(168,213,138,.28)}
.smk-cta button.ghost{background:none;border:0;padding:0;color:#bdb8ad;letter-spacing:1px;font-weight:500}
.smk-foot{position:absolute;bottom:4vh;left:0;right:0;text-align:center;font-size:9px;letter-spacing:4px;color:#7d786d}
/* TIK 5: gold progress */
.gold-progress{position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,#b8964a,#f0d58a);z-index:400;pointer-events:none;transition:width .08s linear}
/* TIK 4: winter focus carousel */
.fc{padding:clamp(24px,4vw,50px) 4% 26px;transition:background-color 1s ease;position:relative;overflow:hidden}
.fc-stage{position:relative;height:clamp(420px,68vh,640px)}
.fc-title{position:absolute;left:0;top:4%;z-index:1;max-width:46%}
.fc-title p{font-size:10px;letter-spacing:3px;color:#555;margin:0 0 14px}
.fc-title h2{font:italic 400 clamp(48px,8vw,128px)/.92 'Playfair Display',serif;letter-spacing:-.03em;margin:0;color:#1b1a18}
.fc-title span{display:block;font-size:12px;color:#555;margin:18px 0 18px}
.fc-title button{background:#171614;color:#fff;border:0;padding:14px 22px;font-size:10px;letter-spacing:2px;cursor:pointer;border-radius:30px}
.fc-slot{position:absolute;bottom:0;width:clamp(150px,21vw,300px);height:78%;border:0;padding:0;cursor:pointer;background:none;transform-origin:bottom center;transition:left .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1),opacity .7s,filter .7s}
.fc-slot img{width:100%;height:100%;object-fit:cover;border-radius:14px;box-shadow:0 24px 50px rgba(0,0,0,.2);background:#d9d4c8;pointer-events:none}
.fc-o0{left:50%;transform:translateX(-50%) scale(1.22);z-index:4}
.fc-o1{left:73%;transform:translateX(-50%) scale(.8);z-index:3;opacity:.95}
.fc-om1{left:27%;transform:translateX(-50%) scale(.8);z-index:3;opacity:.95}
.fc-o2{left:91%;transform:translateX(-50%) scale(.58);z-index:2;opacity:.6;filter:blur(1.5px)}
.fc-om2{left:9%;transform:translateX(-50%) scale(.58);z-index:2;opacity:.6;filter:blur(1.5px)}
.fc-arrow{position:absolute;top:46%;z-index:6;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.85);font-size:24px;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.12)}
.fc-arrow.l{left:0}.fc-arrow.r{right:0}
.fc-card{position:absolute;right:0;bottom:4%;z-index:6;display:grid;grid-template-columns:56px 1fr;gap:12px;align-items:center;padding:12px;min-width:250px;background:rgba(255,255,255,.62);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.75);border-radius:16px;box-shadow:0 12px 30px rgba(0,0,0,.1)}
.fc-card img{width:56px;height:68px;object-fit:cover;border-radius:8px;background:#d9d4c8}
.fc-card b{display:block;font-size:12px}.fc-card small{display:block;font-size:10px;color:#777;margin:2px 0}.fc-card strong{font-size:12px}
.fc-card button{grid-column:1/-1;background:#fff;border:1px solid #e5e0d6;border-radius:30px;padding:9px;font-size:9px;letter-spacing:1.6px;cursor:pointer;transition:background .25s}
.fc-card button:hover{background:#171614;color:#fff}
.fc-dots{position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);display:flex;gap:6px;z-index:6}
.fc-dots i{width:26px;height:3px;background:rgba(0,0,0,.18);border-radius:2px;cursor:pointer;transition:background .3s,width .3s}
.fc-dots i.on{background:#171614;width:40px}
.fc-count{position:absolute;left:0;bottom:-2px;font-size:9px;letter-spacing:2px;color:#666;z-index:6}
.fc-chips{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:26px}
.fc-chips button{background:rgba(255,255,255,.5);border:1px solid rgba(0,0,0,.08);border-radius:30px;padding:10px 20px;font-size:10px;letter-spacing:1.6px;cursor:pointer;transition:background .25s,color .25s}
.fc-chips button.on,.fc-chips button:hover{background:#171614;color:#fff}
@media(max-width:760px){.fc-title{max-width:60%}.fc-slot{height:62%;width:clamp(120px,34vw,200px)}.fc-o2,.fc-om2{display:none}.fc-o1{left:82%}.fc-om1{left:18%}.fc-card{position:relative;margin-top:12px;min-width:0;width:100%;bottom:auto}.fc-stage{height:clamp(380px,58vh,480px)}.fc-arrow{top:36%}.fc-count{display:none}}
/* TIK 7: on the rail */
.rail{background:#e9e9e7;padding:clamp(40px,6vw,72px) 0 0;overflow:hidden}
.rail-head{text-align:center;padding:0 4% 8px}
.rail-head p{font-size:10px;letter-spacing:3px;color:#666;margin:0 0 10px}
.rail-head h2{font:500 clamp(30px,4.4vw,58px)/1 'Playfair Display',serif;margin:0}.rail-head h2 i{color:#9b796b;font-weight:400}
.rail-wrap{position:relative;padding:0 4%}
.rail-bar{height:6px;background:linear-gradient(#4a4a48,#2a2a28);border-radius:3px;margin:26px 3% 0;box-shadow:0 8px 14px rgba(0,0,0,.18)}
.rail-row{display:flex;justify-content:center;align-items:flex-start;gap:clamp(8px,2vw,28px);margin-top:-4px}
.rail-item{position:relative;display:flex;flex-direction:column;align-items:center;flex:0 0 clamp(96px,16vw,210px);cursor:pointer;filter:blur(3px) saturate(.8);opacity:.7;transform:scale(.88);transform-origin:top center;transition:filter .5s,opacity .5s,transform .5s}
.rail-item.on{flex-basis:clamp(150px,24vw,320px);filter:none;opacity:1;transform:none;animation:railSwing 4s ease-in-out infinite;transform-origin:top center}
.rail-item .hanger{margin-top:0}
.rail-item img{width:100%;aspect-ratio:3/4;object-fit:cover;background:#d6d2c8;box-shadow:0 24px 30px -10px rgba(0,0,0,.35)}
.rtag{position:absolute;right:-6px;top:34px;background:#fff;border:1px solid #ddd;font-size:9px;padding:5px 8px;letter-spacing:.6px;transform-origin:top;animation:tagSwing 3s ease-in-out infinite;box-shadow:0 4px 10px rgba(0,0,0,.12)}
@keyframes railSwing{0%,100%{transform:rotate(-.8deg)}50%{transform:rotate(.8deg)}}
@keyframes tagSwing{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
.rail-arrow{position:absolute;top:44%;width:40px;height:40px;border-radius:50%;border:1px solid #888;background:rgba(255,255,255,.7);cursor:pointer;font-size:16px;z-index:3}
.rail-arrow.l{left:2%}.rail-arrow.r{right:2%}
.rail-cap{text-align:center;padding:26px 4% 34px}
.rail-cap b{display:block;font:800 clamp(15px,1.8vw,22px)/1 'DM Sans',sans-serif;letter-spacing:1.5px;text-transform:uppercase}
.rail-cap small{display:block;font-size:11px;color:#666;margin:8px 0 14px}
.rail-cap button{background:none;border:1px solid #171614;border-radius:30px;padding:9px 20px;font-size:10px;letter-spacing:1.6px;cursor:pointer}
.rail-cap button:hover{background:#171614;color:#fff}
.orange-band{background:#ff4b14;color:#111;overflow:hidden;white-space:nowrap;padding:12px 0}
.orange-band div{display:inline-block;font:800 13px 'DM Sans',sans-serif;letter-spacing:2px;animation:bandRun 40s linear infinite}
@keyframes bandRun{to{transform:translateX(-50%)}}
@media(max-width:700px){.rail-item:not(.on){flex-basis:70px}.rail-item.on{flex-basis:46vw}.rail-arrow{display:none}}
/* TIK 2: design studio */
.studio{position:relative;background:#06070d;color:#f4f1ea;display:grid;grid-template-columns:1.25fr 1fr;gap:clamp(20px,4vw,60px);padding:clamp(40px,6vw,80px) 5%;overflow:hidden;align-items:center}
.studio-mist{position:absolute;inset:-20%;background:radial-gradient(circle at 30% 40%,var(--tee),transparent 45%),radial-gradient(circle at 75% 70%,rgba(184,150,74,.5),transparent 40%);opacity:.38;filter:blur(60px);transition:background .8s;animation:mistMove 14s ease-in-out infinite alternate;pointer-events:none}
@keyframes mistMove{to{transform:translate(4%,3%) scale(1.08)}}
.studio-left,.studio-panel{position:relative;z-index:1}
.studio-kicker{font-size:10px;letter-spacing:3px;color:#b8a78e;margin:0 0 16px}
.studio-left h2{font:800 clamp(36px,6vw,84px)/.95 'DM Sans',sans-serif;letter-spacing:-.03em;margin:0 0 24px}
.studio-left h2 i{font-family:'Playfair Display',serif;font-weight:400;color:#a8d58a}
.studio-views{display:inline-flex;gap:4px;background:rgba(255,255,255,.08);padding:4px;border-radius:30px;margin-bottom:10px}
.studio-views button{background:none;border:0;color:#cfcabf;padding:8px 16px;border-radius:30px;font-size:10px;letter-spacing:1.4px;cursor:pointer}
.studio-views button.on{background:#f4f1ea;color:#111}
.tee-stage{position:relative;height:clamp(280px,40vw,420px);display:grid;place-items:center;perspective:900px}
.tee-svg{width:min(78%,380px);filter:drop-shadow(0 30px 30px rgba(0,0,0,.5));animation:teeFloat 5s ease-in-out infinite;transition:transform .4s}
.tee-stage.spin .tee-svg{animation:teeSpin 7s linear infinite}
@keyframes teeFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes teeSpin{to{transform:rotateY(360deg)}}
.tee-ring{position:absolute;bottom:3%;width:min(70%,340px);height:34px;border-radius:50%;border:2px solid rgba(240,213,138,.85);box-shadow:0 0 30px rgba(240,213,138,.6),inset 0 0 20px rgba(240,213,138,.4)}
.studio-panel{background:rgba(10,11,18,.72);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.1);padding:26px;border-radius:6px}
.studio-panel h3{font:700 22px 'DM Sans',sans-serif;margin:0 0 4px}.studio-panel small{font-size:10px;color:#8d877a;letter-spacing:.4px}
.sp-tabs{display:flex;gap:6px;margin:18px 0 14px;border-bottom:1px solid rgba(255,255,255,.1)}
.sp-tabs button{background:none;border:0;color:#8d877a;padding:10px 12px;font-size:11px;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
.sp-tabs button.on{color:#fff;border-color:#f0d58a}
.sp-body{min-height:100px;margin-bottom:14px}
.sw-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.sw-grid button{aspect-ratio:1;border-radius:50%;border:2px solid rgba(255,255,255,.2);cursor:pointer;transition:transform .2s}
.sw-grid button:hover{transform:scale(1.1)}.sw-grid button.on{border-color:#f0d58a;box-shadow:0 0 0 3px rgba(240,213,138,.35)}
.sp-body input{width:100%;box-sizing:border-box;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;padding:12px;font-size:13px;outline:0;margin-bottom:10px}
.font-row,.gfx-row{display:flex;gap:8px;flex-wrap:wrap}
.font-row button,.gfx-row button{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#e9e4d8;padding:10px 14px;font-size:12px;cursor:pointer;border-radius:4px}
.font-row button.on,.gfx-row button.on{background:#f0d58a;color:#111;border-color:#f0d58a}
.sp-sum,.sp-total{display:flex;justify-content:space-between;font-size:12px;color:#bdb8ad;padding:6px 0}
.sp-total{border-top:1px solid rgba(255,255,255,.14);margin-top:8px;padding-top:12px;font-size:14px;color:#fff}.sp-total b{font-size:20px;color:#f0d58a}
.sp-act{display:flex;gap:10px;margin-top:14px}
.sp-reset{background:none;border:1px solid rgba(255,255,255,.25);color:#cfcabf;padding:0 18px;cursor:pointer;font-size:11px}
.sp-req{flex:1;background:#f0d58a;color:#111;border:0;padding:15px;font:700 11px 'DM Sans',sans-serif;letter-spacing:1.8px;cursor:pointer;transition:background .25s}.sp-req:hover{background:#fff}
@media(max-width:860px){.studio{grid-template-columns:1fr}}
/* TIK 5: atelier steps */
.atelier{background:#0e0d0b;color:#f4f1ea;padding:clamp(44px,6vw,84px) 0 clamp(44px,6vw,84px) 5%}
.atelier-head p{font-size:10px;letter-spacing:3px;color:#b8964a;margin:0 0 12px}
.atelier-head h2{font:500 clamp(32px,5vw,68px)/1 'Playfair Display',serif;margin:0 0 34px}.atelier-head h2 i{color:#f0d58a;font-weight:400}
.atelier-row{display:flex;gap:22px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-right:5%}
.atelier-row::-webkit-scrollbar{display:none}
.atelier-row article{flex:0 0 clamp(240px,28vw,360px);scroll-snap-align:start}
.at-img{height:clamp(240px,28vw,360px);overflow:hidden;background:#1d1b17;margin-bottom:16px}
.at-img img{width:100%;height:100%;object-fit:cover;filter:grayscale(.3) contrast(1.05);transition:transform .8s,filter .5s}
.atelier-row article:hover .at-img img{transform:scale(1.07);filter:none}
.atelier-row b{font:500 34px 'Playfair Display',serif;color:#b8964a}
.atelier-row h3{font:500 22px 'Playfair Display',serif;margin:6px 0 8px}
.atelier-row p{font-size:12px;line-height:1.7;color:#a9a396;margin:0;max-width:300px}
/* TIK 6: product hover glow */
.product .product-image{transition:box-shadow .4s,transform .4s}
.product:hover .product-image{box-shadow:0 22px 50px rgba(0,0,0,.2),0 0 0 1px rgba(23,22,20,.85);transform:translateY(-4px)}
/* Video 8: colourful gallery cards + scalloped footer edge + reviews */
.qs-img{display:block;background:var(--qs,#f7d96a);overflow:hidden;border-radius:6px}
.qs-img img{mix-blend-mode:multiply}
.qfoot{position:relative}
.qfoot::before{content:"";position:absolute;left:0;right:0;top:-1px;height:14px;background:radial-gradient(circle at 12px 0,#fbf6e3 12px,transparent 13px) 0 0/24px 14px repeat-x}
.reviews{background:#fff;padding:clamp(40px,6vw,70px) 4%;text-align:center}
.reviews h2{font:800 clamp(28px,4vw,50px)/1 'DM Sans',sans-serif;letter-spacing:-.02em;margin:0 0 26px}
.reviews-row{display:flex;gap:16px;overflow-x:auto;scrollbar-width:none;justify-content:flex-start}
.reviews-row::-webkit-scrollbar{display:none}
.reviews-row article{flex:0 0 clamp(220px,24vw,300px);border:2px solid #2b2118;border-radius:22px;padding:22px 18px;background:#fffdf5}
.reviews-row b{display:block;font-size:15px;margin:10px 0 8px}.reviews-row small{color:#777}
`;


// Horizontal product carousel: mouse drag, touch swipe, arrow buttons, smooth scroll.
// Full-width hero banner slider: autoplay, arrows, dots, touch swipe.
function HeroSlider({ slides, onShop }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const touchX = useRef(null);
  useEffect(() => {
    if (hold || slides.length < 2) return;
    const t = setInterval(() => setI(x => (x + 1) % slides.length), 3000);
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

const EyeIcon = () => <svg className="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>;
const CartIcon = () => <svg className="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h9.3a1 1 0 0 0 1-.8L21 7H6"/></svg>;

// Horizontal product carousel: banner card first, mouse drag, touch swipe, arrows, hover actions.
function SeasonCarousel({ items, money, banner, onShop, onQuick, onAdd, onOpen }) {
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
  const onPointerDown = e => { if (e.pointerType !== 'mouse') return; drag.current = { down: true, moved: false, startX: e.clientX, startLeft: track.current.scrollLeft }; };
  const onPointerMove = e => {
    const d = drag.current; if (!d.down) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 5) { d.moved = true; track.current.classList.add('dragging'); }
    if (d.moved) track.current.scrollLeft = d.startLeft - dx;
  };
  const endDrag = () => { const d = drag.current; if (!d.down) return; d.down = false; track.current.classList.remove('dragging'); setTimeout(() => { d.moved = false; }, 0); };
  const onClickCapture = e => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); } };
  if (!items.length) return <p className="season-empty">New pieces for this edit are coming soon.</p>;
  return <div className="season-carousel">
    <div className="season-products" ref={track} onScroll={update}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag}
      onPointerLeave={endDrag} onPointerCancel={endDrag} onClickCapture={onClickCapture}>
      {banner && banner.image && <button className="season-banner" onClick={() => onShop(banner.type)} draggable={false}>
        <img src={banner.image} alt={banner.label} draggable={false} loading="lazy" />
        <span className="sb-label">{banner.label}</span>
      </button>}
      {items.map(p => <article className="season-product" key={p.id}>
        <div className="sp-media">
          <button className="sp-open" onClick={() => onOpen(p)} draggable={false} aria-label={'View ' + p.name}><img src={p.image} alt={p.name} draggable={false} loading="lazy" /></button>
          {p.tag && <span className="sp-tag">{p.tag}</span>}
          <div className="sp-actions">
            <button className="sp-btn" onClick={() => onQuick(p)}><EyeIcon /><span>QUICK VIEW</span></button>
            <button className="sp-btn" onClick={() => onAdd(p, {}, 1)}><CartIcon /><span>ADD TO CART</span></button>
          </div>
        </div>
        <div className="sp-meta"><b>{p.name}</b><span>{money(p.price)}</span></div>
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

// Quick view window
function QuickView({ p, money, onClose, onAdd, onDetails }) {
  const [size, setSize] = useState('M');
  const [color, setColor] = useState('Black');
  const [qty, setQty] = useState(1);
  useEffect(() => { const k = e => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  return <div className="qv-back" onClick={onClose}><section className="qv" onClick={e => e.stopPropagation()} role="dialog" aria-label={p.name}>
    <button className="qv-close" onClick={onClose} aria-label="Close">×</button>
    <div className="qv-img"><img src={p.image} alt={p.name} /></div>
    <div className="qv-info">
      <h3>{p.name}</h3>
      <strong>{money(p.price)}</strong>
      <small>Tax included</small>
      <div className="qv-label">SIZE</div>
      <div className="qv-opts">{['XS','S','M','L','XL'].map(x => <button key={x} className={size === x ? 'on' : ''} onClick={() => setSize(x)}>{x}</button>)}</div>
      <div className="qv-label">COLOUR · {color}</div>
      <div className="qv-opts">{['Black','Stone','Sand'].map(x => <button key={x} className={color === x ? 'on' : ''} onClick={() => setColor(x)}>{x}</button>)}</div>
      <div className="qv-buy">
        <div className="qv-qty"><button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button><span>{qty}</span><button onClick={() => setQty(q => q + 1)}>＋</button></div>
        <button className="qv-add" onClick={() => { onAdd(p, { size, color }, qty); onClose(); }}>ADD TO CART</button>
      </div>
      <p className="qv-note">Free delivery charges on prepaid payment.</p>
      <button className="qv-link" onClick={() => onDetails(p)}>VIEW FULL DETAILS ↗</button>
    </div>
  </section></div>;
}

// Rotating black top bar
function TopBar() {
  const msgs = ['FREE DELIVERY CHARGES ON PREPAID PAYMENT', 'COMPLIMENTARY DELIVERY ON ORDERS OVER RS. 20,000', 'NEW SEASON ARRIVALS · STYLE WITHOUT LIMITS'];
  const [k, setK] = useState(0);
  useEffect(() => { const t = setInterval(() => setK(x => (x + 1) % msgs.length), 3500); return () => clearInterval(t); }, []);
  return <div className="topbar"><span key={k}>{msgs[k]}</span></div>;
}

// Floating "Chat with us" button (left side)
function ChatWidget({ notify }) {
  const [open, setOpen] = useState(false);
  const items = [
    { k: 'instagram', t: 'IG', c: 'linear-gradient(135deg,#f58529,#dd2a7b,#8134af)', url: SOCIAL.instagram },
    { k: 'whatsapp', t: 'WA', c: '#25d366', url: SOCIAL.whatsapp },
    { k: 'messenger', t: 'MS', c: '#0a7cff', url: SOCIAL.messenger },
    { k: 'tiktok', t: 'TT', c: '#111', url: SOCIAL.tiktok }
  ];
  const click = it => { if (it.url) window.open(it.url, '_blank', 'noopener'); else notify('This channel will be available soon.'); };
  return <div className={'chatw' + (open ? ' open' : '')}>
    <div className="chatw-list">{items.map(it => <button key={it.k} style={{ background: it.c }} onClick={() => click(it)} aria-label={it.k} title={it.k}>{it.t}</button>)}</div>
    <button className="chatw-main" onClick={() => setOpen(o => !o)} aria-label="Chat with us">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>
      <span>{open ? 'CLOSE' : 'CHAT WITH US'}</span>
    </button>
  </div>;
}

// ===== Opening: ink-smoke intro (TIK 1) =====
function SmokeIntro() {
  const [phase, setPhase] = useState(() => {
    try { if (sessionStorage.getItem('qv_intro') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done'; } catch (e) {}
    return 'play';
  });
  const ref = useRef(null);
  useEffect(() => {
    if (phase === 'done') return;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => setPhase(p => p === 'play' ? 'exit' : p), 9000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { if (phase !== 'exit') return; const t = setTimeout(() => setPhase('done'), 1000); return () => clearTimeout(t); }, [phase]);
  useEffect(() => { if (phase !== 'done') return; document.body.style.overflow = ''; try { sessionStorage.setItem('qv_intro', '1'); } catch (e) {} }, [phase]);
  useEffect(() => () => { document.body.style.overflow = ''; }, []);
  if (phase === 'done') return null;
  const enter = () => setPhase(p => p === 'play' ? 'exit' : p);
  const move = e => { const el = ref.current; if (!el) return; el.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3)); el.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3)); };
  return <div ref={ref} className={'smk' + (phase === 'exit' ? ' smk-exit' : '')} onMouseMove={move}>
    <div className="smk-clouds">{[1,2,3,4,5,6].map(k => <i key={k} className={'cloud c' + k}></i>)}</div>
    <div className="smk-copy">
      <p className="smk-eyebrow">✦ QORVÉLI · THE ART OF MENSWEAR</p>
      <h1><span><b>Where style</b></span><span><b>becomes <em>expression.</em></b></span></h1>
      <p className="smk-sub">Considered essentials. Modern statements.<br/>Made to move with you.</p>
      <div className="smk-cta"><button onClick={enter}>STEP INSIDE <span>↗</span></button><button className="ghost" onClick={enter}>Discover the pieces →</button></div>
    </div>
    <div className="smk-foot">CLICK TO ENTER</div>
  </div>;
}

// ===== Gold reading-progress line (TIK 5) =====
function ProgressBar() {
  const [w, setW] = useState(0);
  useEffect(() => {
    const f = () => { const h = document.documentElement.scrollHeight - window.innerHeight; setW(h > 0 ? Math.min(100, window.scrollY / h * 100) : 0); };
    f(); window.addEventListener('scroll', f, { passive: true }); window.addEventListener('resize', f);
    return () => { window.removeEventListener('scroll', f); window.removeEventListener('resize', f); };
  }, []);
  return <div className="gold-progress" style={{ width: w + '%' }}></div>;
}

// ===== Winter focus carousel (TIK 4) =====
const FC_THEMES = ['#efe8e0', '#e3e9ef', '#f1e6d6', '#dfe7ee', '#f3dfd2'];
function FocusCarousel({ items, money, onOpen, onShop }) {
  const types = ['All pieces', ...Array.from(new Set(items.map(p => p.type)))];
  const [chip, setChip] = useState('All pieces');
  const [idx, setIdx] = useState(0);
  const [hold, setHold] = useState(false);
  const tx = useRef(null);
  const list = items.filter(p => chip === 'All pieces' || p.type === chip);
  const n = list.length;
  useEffect(() => { if (hold || n < 2) return; const t = setInterval(() => setIdx(i => (i + 1) % n), 4500); return () => clearInterval(t); }, [hold, n]);
  useEffect(() => { setIdx(0); }, [chip]);
  if (!n) return null;
  const cur = list[idx % n];
  const go = d => setIdx(i => (i + d + n) % n);
  const span = n >= 5 ? 2 : n >= 3 ? 1 : 0;
  const slots = [];
  for (let o = -span; o <= span; o++) slots.push({ o, p: list[((idx + o) % n + n) % n] });
  return <section className="fc" style={{ background: FC_THEMES[idx % FC_THEMES.length] }} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
    onTouchStart={e => { tx.current = e.touches[0].clientX; }} onTouchEnd={e => { if (tx.current == null) return; const dx = e.changedTouches[0].clientX - tx.current; if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1); tx.current = null; }}>
    <div className="fc-stage">
      <div className="fc-title"><p>COLLECTION / WINTER</p><h2>WINTER<br/>EDIT.</h2><span>Considered layers for the season.</span><button onClick={() => onShop('Outerwear')}>SHOP THE COLLECTION ↗</button></div>
      {slots.map(({ o, p }) => <button key={p.id} className={'fc-slot fc-o' + (o < 0 ? 'm' + (-o) : o)} onClick={() => o === 0 ? onOpen(p) : setIdx(i => (i + o + n) % n)} aria-label={p.name}><img src={p.image} alt={p.name} draggable={false} /></button>)}
      {n > 1 && <><button className="fc-arrow l" onClick={() => go(-1)} aria-label="Previous">‹</button><button className="fc-arrow r" onClick={() => go(1)} aria-label="Next">›</button></>}
      <div className="fc-card"><img src={cur.image} alt="" /><div><b>{cur.name}</b><small>{cur.type}</small><strong>{money(cur.price)}</strong></div><button onClick={() => onOpen(cur)}>VIEW PRODUCT ↗</button></div>
      <div className="fc-dots">{list.map((_, k) => <i key={k} className={k === idx % n ? 'on' : ''} onClick={() => setIdx(k)}></i>)}</div>
      <div className="fc-count">{String(idx % n + 1).padStart(2, '0')} — {String(n).padStart(2, '0')} / DRAG TO EXPLORE</div>
    </div>
    <div className="fc-chips">{types.map(t => <button key={t} className={chip === t ? 'on' : ''} onClick={() => setChip(t)}>{t.toUpperCase()}</button>)}</div>
  </section>;
}

// ===== On the rail (TIK 7) =====
function RailSection({ items, money, onOpen }) {
  const [idx, setIdx] = useState(0);
  const n = items.length;
  if (!n) return null;
  const at = o => items[((idx + o) % n + n) % n];
  const cur = at(0);
  const band = 'NEW DROPS ✦ MADE TO MOVE ✦ STYLE WITHOUT LIMITS ✦ QORVÉLI ✦ ';
  return <section className="rail">
    <div className="rail-head"><p>ON THE RAIL</p><h2>Pick it off <i>the hook.</i></h2></div>
    <div className="rail-wrap">
      <div className="rail-bar"></div>
      <div className="rail-row">{[-2, -1, 0, 1, 2].map(o => { const p = at(o); return <div key={o} className={'rail-item' + (o === 0 ? ' on' : '')} onClick={() => o === 0 ? onOpen(p) : setIdx(i => (i + o + n) % n)}>
        <svg className="hanger" width="46" height="30" viewBox="0 0 46 30" fill="none" stroke="#2a2a28" strokeWidth="2"><path d="M23 2c3 0 5 2 5 4s-3 3-5 5L3 26h40L23 11"/></svg>
        <img src={p.image} alt={p.name} draggable={false} />
        {o === 0 && <span className="rtag">{money(p.price)}</span>}
      </div>; })}</div>
      <button className="rail-arrow l" onClick={() => setIdx(i => (i - 1 + n) % n)} aria-label="Previous">←</button>
      <button className="rail-arrow r" onClick={() => setIdx(i => (i + 1) % n)} aria-label="Next">→</button>
    </div>
    <div className="rail-cap"><b>{cur.name}</b><small>{cur.type} · {money(cur.price)}</small><button onClick={() => onOpen(cur)}>VIEW PIECE ↗</button></div>
    <div className="orange-band"><div>{band.repeat(8)}</div></div>
  </section>;
}

// ===== Design studio (TIK 2) =====
const STUDIO = { base: 4500, text: 500, graphic: 500 };
const TEE_PATH = 'M90 20 L120 30 Q150 52 180 30 L210 20 L272 62 L246 102 L216 86 L216 272 L84 272 L84 86 L54 102 L28 62 Z';
const TEE_COLORS = [['#ffffff','White'],['#e8e2d4','Bone'],['#c9b99d','Sand'],['#171714','Black'],['#2b3a55','Navy'],['#5a6b4b','Olive'],['#8c3a32','Brick'],['#b8a78e','Oat'],['#9cc3d8','Sky'],['#e0a43a','Amber']];
const TEE_FONTS = [['Serif',"'Playfair Display',serif"],['Sans',"'DM Sans',sans-serif"],['Mono',"monospace"],['Italic',"Georgia,serif"]];
const GFX = ['None','Star','Bolt','Heart','Sun','Peak'];
function Glyph({ k, fill }) {
  if (k === 'Star') return <polygon points="150,92 160,118 188,118 166,134 174,160 150,144 126,160 134,134 112,118 140,118" fill={fill} />;
  if (k === 'Bolt') return <polygon points="156,88 126,132 148,132 142,164 176,116 152,116" fill={fill} />;
  if (k === 'Heart') return <path d="M150 160 C110 134 118 98 142 102 C148 103 150 108 150 108 C150 108 152 103 158 102 C182 98 190 134 150 160Z" fill={fill} />;
  if (k === 'Sun') return <g fill={fill} stroke={fill}><circle cx="150" cy="126" r="16"/>{[0,45,90,135,180,225,270,315].map(a => <line key={a} x1={150 + Math.cos(a * Math.PI / 180) * 24} y1={126 + Math.sin(a * Math.PI / 180) * 24} x2={150 + Math.cos(a * Math.PI / 180) * 34} y2={126 + Math.sin(a * Math.PI / 180) * 34} strokeWidth="4" strokeLinecap="round"/>)}</g>;
  if (k === 'Peak') return <g fill={fill}><polygon points="110,160 140,100 160,134 172,114 196,160"/></g>;
  return null;
}
function DesignStudio({ money, notify }) {
  const [color, setColor] = useState(TEE_COLORS[3]);
  const [text, setText] = useState('QORVÉLI');
  const [font, setFont] = useState(TEE_FONTS[0]);
  const [gfx, setGfx] = useState('Star');
  const [size, setSize] = useState('M');
  const [view, setView] = useState('Front');
  const [tab, setTab] = useState('Colour');
  const hex = color[0].replace('#', '');
  const lum = (parseInt(hex.slice(0, 2), 16) * 299 + parseInt(hex.slice(2, 4), 16) * 587 + parseInt(hex.slice(4, 6), 16) * 114) / 1000;
  const ink = lum > 140 ? '#171714' : '#f4f1ea';
  const total = STUDIO.base + (text.trim() ? STUDIO.text : 0) + (gfx !== 'None' ? STUDIO.graphic : 0);
  const fs = Math.max(14, Math.min(34, 250 / Math.max(6, text.length)));
  const request = () => {
    const msg = 'Custom tee request — colour: ' + color[1] + ', size: ' + size + ', text: ' + (text.trim() || 'none') + ' (' + font[0] + '), graphic: ' + gfx + '. Estimated ' + money(total) + '.';
    if (CONTACT.whatsapp) window.open('https://wa.me/' + CONTACT.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    else notify('Custom orders open soon. Your design: ' + color[1] + ' tee, size ' + size + ', ' + money(total) + '.');
  };
  return <section className="studio" style={{ '--tee': color[0] }}>
    <div className="studio-mist"></div>
    <div className="studio-left">
      <p className="studio-kicker">✦ LIVE DESIGN STUDIO</p>
      <h2>Your piece,<br/><i>made yours.</i></h2>
      <div className="studio-views">{['Front', 'Back', '360°'].map(v => <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v}</button>)}</div>
      <div className={'tee-stage' + (view === '360°' ? ' spin' : '')}>
        <svg className="tee-svg" viewBox="0 0 300 290" role="img" aria-label="T-shirt preview">
          <defs><linearGradient id="teeShade" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".2"/><stop offset=".5" stopColor="#fff" stopOpacity=".1"/><stop offset="1" stopColor="#000" stopOpacity=".24"/></linearGradient></defs>
          <path d={TEE_PATH} fill={color[0]} /><path d={TEE_PATH} fill="url(#teeShade)" />
          <path d="M120 30 Q150 58 180 30" fill="none" stroke={ink} strokeOpacity=".25" strokeWidth="4" />
          {view === 'Back' ? <text x="150" y="62" textAnchor="middle" fontSize="9" letterSpacing="3" fill={ink} opacity=".7">QORVÉLI</text> : <g>
            <Glyph k={gfx} fill={ink} />
            {text.trim() && <text x="150" y="198" textAnchor="middle" fontSize={fs} fill={ink} style={{ fontFamily: font[1], fontWeight: 600 }}>{text}</text>}
          </g>}
        </svg>
        <div className="tee-ring"></div>
      </div>
    </div>
    <div className="studio-panel">
      <h3>Classic Tee</h3><small>Heavyweight cotton · regular fit (sample piece)</small>
      <div className="sp-tabs">{['Colour', 'Text', 'Graphic', 'Size'].map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      <div className="sp-body">
        {tab === 'Colour' && <div className="sw-grid">{TEE_COLORS.map(c => <button key={c[0]} className={color[0] === c[0] ? 'on' : ''} style={{ background: c[0] }} title={c[1]} onClick={() => setColor(c)} aria-label={c[1]}></button>)}</div>}
        {tab === 'Text' && <><input value={text} maxLength={18} onChange={e => setText(e.target.value)} placeholder="Your text" /><div className="font-row">{TEE_FONTS.map(f => <button key={f[0]} className={font[0] === f[0] ? 'on' : ''} style={{ fontFamily: f[1] }} onClick={() => setFont(f)}>{f[0]}</button>)}</div></>}
        {tab === 'Graphic' && <div className="gfx-row">{GFX.map(g => <button key={g} className={gfx === g ? 'on' : ''} onClick={() => setGfx(g)}>{g}</button>)}</div>}
        {tab === 'Size' && <div className="gfx-row">{['XS', 'S', 'M', 'L', 'XL'].map(s => <button key={s} className={size === s ? 'on' : ''} onClick={() => setSize(s)}>{s}</button>)}</div>}
      </div>
      <div className="sp-sum"><span>Base tee</span><b>{money(STUDIO.base)}</b></div>
      <div className="sp-sum"><span>Custom text</span><b>{text.trim() ? money(STUDIO.text) : '—'}</b></div>
      <div className="sp-sum"><span>Graphic</span><b>{gfx !== 'None' ? money(STUDIO.graphic) : '—'}</b></div>
      <div className="sp-total"><span>Estimated total</span><b>{money(total)}</b></div>
      <div className="sp-act"><button className="sp-reset" onClick={() => { setColor(TEE_COLORS[3]); setText('QORVÉLI'); setGfx('Star'); setSize('M'); setFont(TEE_FONTS[0]); }}>Reset</button><button className="sp-req" onClick={request}>REQUEST THIS DESIGN ↗</button></div>
    </div>
  </section>;
}

// ===== Atelier steps (TIK 5) =====
function AtelierSteps({ items }) {
  const steps = [['01', 'Concept', 'Every piece starts as a considered sketch and a clear point of view.'], ['02', 'Pattern & cut', 'Clean lines, measured and cut with intention for a modern fit.'], ['03', 'Stitch', 'Details are finished with care so each piece lasts beyond the season.'], ['04', 'Finish', 'Checked, pressed and ready to move with you.']];
  return <section className="atelier">
    <div className="atelier-head"><p>THE ATELIER</p><h2>Four steps to <i>forever.</i></h2></div>
    <div className="atelier-row">{steps.map((s, k) => <article key={s[0]}><div className="at-img">{items[k % Math.max(1, items.length)] && <img src={items[k % items.length].image} alt="" loading="lazy" />}</div><b>{s[0]}</b><h3>{s[1]}</h3><p>{s[2]}</p></article>)}</div>
  </section>;
}


function ReviewsStrip({ items }) {
  if (!items.length) return null;
  return <section className="reviews"><h2>WHAT SHOPPERS SAY!</h2><div className="reviews-row">{items.map((r, k) => <article key={k}><span>★★★★★</span><b>{r.text}</b><small>{r.name}</small></article>)}</div></section>;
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
  const [quick,setQuick] = useState(null);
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
  const openProduct = p => {setSelectedProduct(p);setSelectedSize('M');setSelectedColor('Black');setPage('product');window.scrollTo(0,0);};
  const quickAdd = (p,v,q) => {for(let i=0;i<q;i++)add(p,v);};
  const goNav = n => {setGender('Men');setCategory(n.type||'All pieces');setEdit(n.edit||'All edits');setPage('shop');setMobileMenu(false);setTimeout(()=>document.getElementById('collection')?.scrollIntoView({behavior:'smooth'}),60);};
  const searchGo = e => {if(e.key==='Enter'){setPage('shop');setTimeout(()=>document.getElementById('collection')?.scrollIntoView({behavior:'smooth'}),60);}};
  const shopType = t => {setGender('Men');setCategory(t||'All pieces');setEdit('All edits');setPage('shop');setTimeout(()=>document.getElementById('collection')?.scrollIntoView({behavior:'smooth'}),50);};
  const imgFor = (type,k) => (menStock.find(p=>p.type===type)||menStock[k%Math.max(1,menStock.length)]||{}).image;
  const heroSlides = [{kicker:'THE NEW SEASON',title:'Form in motion.',type:'',image:menStock[0]?.image},{kicker:'THE WINTER COLLECTION',title:'Winter edit.',type:'Outerwear',image:imgFor('Outerwear',1)},{kicker:'THE SUMMER COLLECTION',title:'Summer shirts.',type:'Shirts',image:imgFor('Shirts',2)},{kicker:'THE AUTUMN COLLECTION',title:'Tailored trousers.',type:'Trousers',image:imgFor('Trousers',3)}].filter(x=>x.image);
  const navLinks = (type) => [{label:'View all',type},{label:'New in',type,edit:'New arrivals'},{label:'Best sellers',type,edit:'Best sellers'}];
  const navItems = [{label:'NEW ARRIVALS',badge:'New In',tone:'new',edit:'New arrivals',image:imgFor('Shirts',0),links:[{label:'View all',edit:'New arrivals'},{label:'Shirts',type:'Shirts',edit:'New arrivals'},{label:'Trousers',type:'Trousers',edit:'New arrivals'},{label:'Outerwear',type:'Outerwear',edit:'New arrivals'}]},{label:'SHIRTS',type:'Shirts',image:imgFor('Shirts',1),links:navLinks('Shirts')},{label:'TROUSERS',type:'Trousers',image:imgFor('Trousers',2),links:navLinks('Trousers')},{label:'OUTERWEAR',type:'Outerwear',image:imgFor('Outerwear',3),links:navLinks('Outerwear')},{label:'KNITWEAR',type:'Knitwear',image:imgFor('Knitwear',0),links:navLinks('Knitwear')},{label:'BEST SELLERS',edit:'Best sellers',image:imgFor('Outerwear',0),links:[{label:'View all',edit:'Best sellers'}]},{label:'SPECIAL OFFERS',badge:'Offers',tone:'sale',edit:'Special offers',image:imgFor('Trousers',1),links:[{label:'View all',edit:'Special offers'}]}];
  const seasonalGroups = [{name:'WINTER',title:'Winter',accent:'collection.',note:'THE WINTER COLLECTION',types:['Outerwear','Knitwear']},{name:'SUMMER',title:'Summer',accent:'collection.',note:'THE SUMMER COLLECTION',types:['Shirts','Trousers']},{name:'SPRING',title:'Spring',accent:'collection.',note:'THE SPRING COLLECTION',types:['Shirts']},{name:'AUTUMN',title:'Autumn',accent:'collection.',note:'THE AUTUMN COLLECTION',types:['Outerwear','Trousers']}];

  return <div className="site">
    <style>{seasonCss}</style>
    <ProgressBar/>
    <SmokeIntro/>
    <TopBar/>
    <header className="qhead">
      <div className="qh-main">
        <button className="qh-burger" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu">☰</button>
        <button className="qh-logo" onClick={()=>{setPage('shop');setGender('Men');setCategory('All pieces');setEdit('All edits');setQuery('');window.scrollTo(0,0)}}>QORVÉLI</button>
        <label className="qh-search"><input id="search" value={query} onChange={e=>{setQuery(e.target.value);if(page!=='shop')setPage('shop')}} onKeyDown={searchGo} placeholder="Search for products" aria-label="Search for products"/><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></label>
        <div className="qh-actions">
          <button onClick={()=>setPage(page==='account'?'shop':'account')} aria-label="Account"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg></button>
          <button onClick={()=>setNotice(wishlist.length?('You have '+wishlist.length+' saved piece(s).'):'Tap the heart on a piece to save it.')} aria-label="Wishlist"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg><i>{wishlist.length}</i></button>
          <button className="bag-link" onClick={()=>setDrawer(true)} aria-label="Bag"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M5 7h14l-1 13H6L5 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><i>{cartCount}</i></button>
        </div>
      </div>
      <nav className={'qnav'+(mobileMenu?' open':'')}><ul>
        {navItems.map(n=><li className="qnav-item" key={n.label}><button className="qnav-link" onClick={()=>goNav(n)}>{n.label}{n.badge&&<em className={'qbadge '+n.tone}>{n.badge}</em>}</button>
          <div className="qmega"><ul>{n.links.map(l=><li key={l.label}><button onClick={()=>goNav(l)}>{l.label}</button></li>)}</ul>{n.image&&<img src={n.image} alt="" loading="lazy"/>}</div></li>)}
        <li className="qnav-item"><a className="qnav-link" href="#story" onClick={()=>setMobileMenu(false)}>OUR STORY</a></li>
      </ul></nav>
    </header>

    {page==='account' ? <main className="account-page"><p className="eyebrow">YOUR QORVÉLI</p><h1>Welcome to<br/><i>your space.</i></h1><p>Customer accounts and order history will be connected when the store backend is configured.</p><button className="dark-button" onClick={()=>setPage('shop')}>BACK TO THE COLLECTION</button></main> :
    page==='admin' ? <AdminPanel onStorefront={()=>setPage('shop')} /> :
    page==='studio' ? <main className="studio-shell"><aside className="studio-sidebar"><button className="studio-back" onClick={()=>setPage('admin')}>← BACK TO COMMERCE</button><div className="studio-brand">QORVÉLI<span>STUDIO / 01</span></div><p>WORKSPACE</p>{['Design workspace','Fabric library','Production quotes','Upload to production'].map(x=><button key={x} className={studioTab===x?'studio-nav-active':''} onClick={()=>setStudioTab(x)}>{x}</button>)}<div className="studio-sidebar-foot">FASHION SYSTEMS<br/><span>CONCEPT WORKSPACE · 2026</span></div></aside><section className="studio-content"><header className="studio-header"><div><p className="studio-kicker">QORVÉLI / CREATIVE OPERATIONS</p><h1>{studioTab}</h1></div><span className="studio-status">● CONCEPT MODE</span></header>{studioTab==='Design workspace' ? <><div className="studio-intro"><div><small>GARMENT DEVELOPMENT / 001</small><h2>Shape the next<br/><i>statement piece.</i></h2><p>Explore garment direction, material character and colour stories in one creative workspace.</p></div><div className="studio-visual"><div className="studio-orbit orbit-one"></div><div className="studio-orbit orbit-two"></div><div className="studio-garment"><span>Q.</span></div><small>GARMENT PREVIEW · CONCEPT</small></div></div><div className="studio-workgrid"><section className="studio-card"><div className="studio-card-head"><b>01 / MATERIAL SELECTOR</b><span>CHOOSE A TEXTURE</span></div><div className="fabric-options">{['Silk satin','Organic cotton','Linen blend','Wool twill'].map((x,i)=><button key={x} className={studioFabric===x?'fabric-selected':''} onClick={()=>setStudioFabric(x)}><span className={'fabric-swatch fabric-'+i}></span>{x}</button>)}</div><p className="studio-selected">SELECTED MATERIAL <b>{studioFabric}</b></p></section><section className="studio-card"><div className="studio-card-head"><b>02 / COLOUR STORY</b><span>PALETTE</span></div><div className="studio-colors">{[{c:'#b8a78e',n:'OAT'},{c:'#252521',n:'INK'},{c:'#747866',n:'SAGE'},{c:'#e5ded1',n:'BONE'},{c:'#765b50',n:'CLAY'}].map(x=><button key={x.c} onClick={()=>setStudioColor(x.c)} className={studioColor===x.c?'color-selected':''} title={x.n}><i style={{background:x.c}}></i><small>{x.n}</small></button>)}</div><p className="studio-selected">ACTIVE COLOUR <b>{studioColor.toUpperCase()}</b></p></section></div><section className="studio-card studio-production"><div className="studio-card-head"><b>03 / PRODUCTION PIPELINE</b><span>DESIGN TO DELIVERY</span></div><div className="production-steps"><div className="step-current"><b>01</b><span>Concept</span><small>IN PROGRESS</small></div><div><b>02</b><span>Sample</span><small>UP NEXT</small></div><div><b>03</b><span>Approval</span><small>WAITING</small></div><div><b>04</b><span>Production</span><small>WAITING</small></div></div></section></> : studioTab==='Fabric library' ? <section className="studio-card studio-library"><div className="studio-card-head"><b>MATERIAL LIBRARY</b><span>STARTER SWATCH COLLECTION</span></div><div className="library-grid">{['Silk satin','Organic cotton','Linen blend','Wool twill','Recycled denim','Fine rib knit'].map((x,i)=><button key={x} onClick={()=>{setStudioFabric(x);setStudioTab('Design workspace')}}><span className={'fabric-swatch fabric-'+(i%4)}></span><b>{x}</b><small>VIEW IN WORKSPACE ↗</small></button>)}</div></section> : studioTab==='Production quotes' ? <section className="studio-card studio-library"><div className="studio-card-head"><b>MANUFACTURER QUOTES</b><span>DEMO DATA</span></div><div className="quote-row"><span>Atelier sample run<small>Sample development · 25 units</small></span><b>Awaiting quote</b></div><div className="quote-row"><span>Core collection<small>Cut & sew · 100 units</small></span><b>Not requested</b></div><p className="studio-note">Manufacturer accounts and live quote requests will be connected in a later production-management phase.</p></section> : <section className="studio-card studio-library"><div className="studio-card-head"><b>UPLOAD DESIGN FILES</b><span>PRODUCTION HANDOFF</span></div><div className="studio-upload"><span>↑</span><b>Prepare a design handoff</b><p>Upload garment sketches, tech packs or reference artwork when file storage is connected.</p><button onClick={()=>setNotice('File upload will activate when secure project storage is connected.')}>＋ SELECT DESIGN FILE</button></div><p className="studio-note">This is a workflow preview. Files are not uploaded or sent to a manufacturer yet.</p></section>}<footer className="studio-footer">QORVÉLI STUDIO · CREATIVE WORKSPACE PREVIEW <button onClick={()=>setPage('shop')}>VIEW STOREFRONT ↗</button></footer></section></main> :
    page==='product' && selectedProduct ? <main className="product-detail"><button className="back-link" onClick={()=>setPage('shop')}>← BACK TO COLLECTION</button><div className="detail-layout"><div className="detail-gallery"><img className="detail-main-image" src={selectedProduct.image} alt={selectedProduct.name}/><div className="detail-thumbs"><img src={selectedProduct.image} alt="Product view"/><img src={selectedProduct.image} alt="Product detail"/><img src={selectedProduct.image} alt="Product texture"/></div></div><div className="detail-info"><p className="eyebrow">QORVÉLI / {selectedProduct.category.toUpperCase()}</p><h1>{selectedProduct.name}</h1><div className="detail-rating">★★★★★ <span>4.8 · Customer favourite</span></div><strong className="detail-price">{money(selectedProduct.price)}</strong><p className="detail-copy">A considered wardrobe essential, designed with a modern silhouette and thoughtful details. Made to bring effortless confidence to everyday dressing.</p><div className="detail-option"><b>COLOUR</b><span>{selectedColor}</span></div><div className="swatches">{['Black','Stone','Sand'].map(x=><button key={x} className={selectedColor===x?'chosen':''} onClick={()=>setSelectedColor(x)} aria-label={x} title={x}><i style={{background:({Black:'#171714',Stone:'#b8b3a8',Sand:'#c9b99d'})[x]}}/></button>)}</div><div className="detail-option"><b>SELECT SIZE</b><span>Size guide ↗</span></div><div className="sizes">{['XS','S','M','L','XL'].map(x=><button key={x} className={selectedSize===x?'chosen':''} onClick={()=>setSelectedSize(x)}>{x}</button>)}</div><button className="dark-button detail-add" onClick={()=>add(selectedProduct,{size:selectedSize,color:selectedColor})}>ADD TO BAG · {money(selectedProduct.price)}</button><div className="detail-accordions"><details open><summary>PRODUCT DESCRIPTION</summary><p>Refined everyday design, versatile styling and a considered fit. A timeless addition to your wardrobe.</p></details><details><summary>DETAILS & CARE</summary><p>Care instructions and exact fabric composition will be added with verified product information.</p></details><details><summary>DELIVERY & RETURNS</summary><p>Delivery options and return policy will be confirmed at checkout.</p></details></div><div className="review-preview"><b>Customer reviews</b><p>★★★★★ <span>4.8 out of 5 · Preview rating</span></p><small>Verified customer reviews will appear here once customer accounts and orders are active.</small></div></div></div></main> :
    <>
      <HeroSlider slides={heroSlides} onShop={shopType}/>
      <section className="intro-strip"><span>DESIGNED WITH INTENTION</span><b>✳</b><span>MADE FOR EVERY DAY</span><b>✳</b><span>DEFINED BY YOU</span></section><div className="brand-marquee">NEW SEASON&nbsp; ✳ &nbsp;NEW PERSPECTIVE&nbsp; ✳ &nbsp;STYLE WITHOUT LIMITS&nbsp; ✳ &nbsp;NEW SEASON&nbsp; ✳</div><section className="shopcat"><h2>Shop by <i>category.</i></h2><p>FIND YOUR PIECE</p><div className="shopcat-row">{categories.filter(c=>c!=='All pieces').map((c,k)=><button key={c} onClick={()=>shopType(c)}><span className="circle"><img src={(menStock.find(p=>p.type===c)||menStock[k%Math.max(1,menStock.length)]||{}).image} alt={c} loading="lazy"/></span>{c.toUpperCase()}</button>)}</div></section>
      <FocusCarousel items={menStock} money={money} onOpen={openProduct} onShop={shopType}/>
      <section className="seasonal section seasonal-editorial"><div className="seasonal-intro"><p className="eyebrow">QORVÉLI / THE YEAR IN STYLE</p><h2>Seasons of<br/><i>expression.</i></h2><p>Four considered edits. One point of view.</p></div>{seasonalGroups.map((season,index)=>{const items=menStock.filter(p=>season.types.includes(p.type));return <section className="season-row" key={season.name}><div className="season-row-heading"><div><p className="eyebrow">0{index+1} / QORVÉLI SEASONAL EDIT</p><h3>{season.title} <i>{season.accent}</i></h3><span>{season.note}</span></div><span className="season-count">{String(items.length).padStart(2,'0')} PIECES</span></div><SeasonCarousel items={items} money={money} banner={{image:imgFor(season.types[0],index),label:season.note,type:season.types[0]}} onShop={shopType} onQuick={setQuick} onAdd={quickAdd} onOpen={openProduct}/></section>})}</section><RailSection items={menStock} money={money} onOpen={openProduct}/>
      <DesignStudio money={money} notify={setNotice}/>
      <AtelierSteps items={menStock}/>
      <section className="collection section" id="collection">
        <div className="section-heading"><div><p className="eyebrow">THE QORVÉLI EDIT</p><h2>Find your <i>form.</i></h2></div><p className="section-note">A considered edit of modern essentials<br/>and pieces worth keeping.</p></div>
        <div className="toolbar">
          <div className="gender-tabs">{['Men'].map(x=><button className="active" onClick={()=>{setGender('Men');setCategory('All pieces')}} key={x}>MEN</button>)}</div>
          <div className="tools-right"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search pieces..." /><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div>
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
    <ReviewsStrip items={REVIEWS}/>
    <section className="qstyled"><h2>STYLE GALLERY</h2><p>#Qorveli</p><div className="qstyled-row">{menStock.map((p,k)=><button key={p.id} onClick={()=>openProduct(p)}><span className="qs-img" style={{'--qs':['#f7d96a','#c9d68a','#f2b6c1','#e0b98a'][k%4]}}><img src={p.image} alt={p.name} loading="lazy"/></span><b>{p.name}</b><small>{money(p.price)}</small></button>)}</div></section>
    <footer className="qfoot" id="footer">
      <div className="qfoot-grid">
        <div><h4>CONTACT US</h4>{(CONTACT.address||CONTACT.email||CONTACT.phone||CONTACT.whatsapp)?<>{CONTACT.address&&<p>{CONTACT.address}</p>}{CONTACT.email&&<a href={'mailto:'+CONTACT.email}>{CONTACT.email}</a>}{CONTACT.phone&&<a href={'tel:'+CONTACT.phone}>{CONTACT.phone}</a>}{CONTACT.whatsapp&&<a href={'https://wa.me/'+CONTACT.whatsapp.replace(/\D/g,'')} target="_blank" rel="noreferrer">WhatsApp {CONTACT.whatsapp}</a>}</>:<p>Contact details coming soon.</p>}</div>
        <div><h4>CUSTOMER SUPPORT</h4>{['Store Locator','Shipping Policy','Return & Exchange Policy'].map(x=><button key={x} onClick={()=>setNotice(x+' page is coming soon.')}>{x}</button>)}</div>
        <div><h4>HELP</h4>{['Terms & Conditions',"FAQ's",'Privacy Policy'].map(x=><button key={x} onClick={()=>setNotice(x+' page is coming soon.')}>{x}</button>)}</div>
        <div><h4>NEWSLETTER SIGNUP</h4><form className="qfoot-news" onSubmit={e=>{e.preventDefault();setNotice('Thank you. Newsletter signup will activate with the store backend.')}}><input type="email" placeholder="Your email address" required/><button type="submit">Subscribe</button></form>
          <div className="qfoot-social">{[['f','facebook'],['ig','instagram'],['tt','tiktok'],['wa','whatsapp']].map(([t,k])=><button key={k} aria-label={k} onClick={()=>SOCIAL[k]?window.open(SOCIAL[k],'_blank','noopener'):setNotice('This channel will be available soon.')}>{t}</button>)}</div>
          <div className="qfoot-pay">{['EasyPaisa','JazzCash','NayaPay','SadaPay','Visa','Mastercard','COD'].map(x=><span key={x}>{x}</span>)}</div></div>
      </div>
      <div className="qfoot-bottom"><span>Copyright © 2026 QORVÉLI. All rights reserved.</span><button onClick={()=>setPage('admin')}>ADMIN PREVIEW</button></div>
    </footer>
    <ChatWidget notify={setNotice}/>
    {quick&&<QuickView p={quick} money={money} onClose={()=>setQuick(null)} onAdd={quickAdd} onDetails={p=>{setQuick(null);openProduct(p)}}/>}

    {drawer&&<div className="overlay" onClick={()=>setDrawer(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your bag <i>({cartCount})</i></h2></div><button onClick={()=>setDrawer(false)}>✕</button></div>{notice&&<p className="notice">{notice}</p>}{cart.length===0?<div className="empty-bag"><p>Your bag is waiting for something considered.</p><button className="dark-button" onClick={()=>setDrawer(false)}>CONTINUE SHOPPING</button></div>:<><div className="cart-items">{cart.map(p=><div className="cart-item" key={p.id}><img src={p.image} alt={p.name}/><div><h3>{p.name}</h3><p>{money(p.price)}</p><div className="qty"><button onClick={()=>setCart(old=>old.map(x=>x.id===p.id?{...x,qty:Math.max(1,x.qty-1)}:x))}>−</button><span>{p.qty}</span><button onClick={()=>setCart(old=>old.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x))}>＋</button><button className="remove" onClick={()=>setCart(old=>old.filter(x=>x.id!==p.id))}>REMOVE</button></div></div></div>)}</div><div className="drawer-total"><div><span>SUBTOTAL</span><b>{money(total)}</b></div>{!checkoutOpen ? <><small>Delivery fee: confirmed by store team after order.</small><button className="dark-button" onClick={()=>{setCheckoutOpen(true);setCheckoutMessage('')}}>PROCEED TO CHECKOUT ↗</button></> : <form id="qorveli-checkout-form" className="checkout-form" onSubmit={e=>{e.preventDefault();setPaymentDialog(true)}}><div className="checkout-title"><div><p className="eyebrow">SECURE CHECKOUT</p><h3>Delivery <i>details.</i></h3></div><span>01 / 02</span></div><div className="checkout-fields"><label>FULL NAME<input placeholder="________________________________" required value={checkout.name} onChange={e=>setCheckout({...checkout,name:e.target.value})}/></label><label>EMAIL<input type="email" placeholder="________________________________" required value={checkout.email} onChange={e=>setCheckout({...checkout,email:e.target.value})}/></label><label>PHONE NUMBER<input type="tel" placeholder="+92 3XX XXXXXXX" required value={checkout.phone} onChange={e=>setCheckout({...checkout,phone:e.target.value})}/></label><label>ADDRESS<input placeholder="________________________________" required value={checkout.address} onChange={e=>setCheckout({...checkout,address:e.target.value})}/></label><label>CITY<input placeholder="________________________________" required value={checkout.city} onChange={e=>setCheckout({...checkout,city:e.target.value})}/></label><label>COUNTRY<input placeholder="________________________________" required value={checkout.country} onChange={e=>setCheckout({...checkout,country:e.target.value})}/></label><label>POSTAL CODE<input placeholder="________________________________" required value={checkout.postalCode} onChange={e=>setCheckout({...checkout,postalCode:e.target.value})}/></label></div><div className="payment-heading"><span>02 / PAYMENT METHOD</span><small>SELECT YOUR PREFERRED METHOD</small></div><div className="payment-options"><button type="button" className={checkout.payment==='EasyPaisa'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'EasyPaisa'})}><span className="payment-icon">E</span><span><b>EasyPaisa</b><small>Online payment</small></span><i>{checkout.payment==='EasyPaisa'?'●':'○'}</i></button><button type="button" className={checkout.payment==='JazzCash'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'JazzCash'})}><span className="payment-icon">J</span><span><b>JazzCash</b><small>Online payment</small></span><i>{checkout.payment==='JazzCash'?'●':'○'}</i></button><button type="button" className={checkout.payment==='NayaPay'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'NayaPay'})}><span className="payment-icon">N</span><span><b>NayaPay</b><small>Online payment</small></span><i>{checkout.payment==='NayaPay'?'●':'○'}</i></button><button type="button" className={checkout.payment==='SadaPay'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'SadaPay'})}><span className="payment-icon">S</span><span><b>SadaPay</b><small>Online payment</small></span><i>{checkout.payment==='SadaPay'?'●':'○'}</i></button><button type="button" className={checkout.payment==='Bank transfer'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'Bank transfer'})}><span className="payment-icon">B</span><span><b>Bank transfer</b><small>Direct bank payment</small></span><i>{checkout.payment==='Bank transfer'?'●':'○'}</i></button><button type="button" className={checkout.payment==='Google Pay'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'Google Pay'})}><span className="payment-icon">G</span><span><b>Google Pay</b><small>Online payment</small></span><i>{checkout.payment==='Google Pay'?'●':'○'}</i></button><button type="button" className={checkout.payment==='Cash on delivery'?'payment-option chosen':'payment-option'} onClick={()=>setCheckout({...checkout,payment:'Cash on delivery'})}><span className="payment-icon">₨</span><span><b>Cash on delivery</b><small>Pay when your order arrives</small></span><i>{checkout.payment==='Cash on delivery'?'●':'○'}</i></button></div><div className="checkout-order-total"><span>ORDER TOTAL</span><b>{money(total)}</b></div><button className="dark-button checkout-submit" disabled={checkoutBusy}>CONTINUE TO PAYMENT <span>↗</span></button><button type="button" className="checkout-back" onClick={()=>setCheckoutOpen(false)}>← BACK TO BAG</button>{checkoutMessage&&<p role="status">{checkoutMessage}</p>}</form>}</div></>}</aside></div>}
    {paymentDialog&&<div className="payment-modal-backdrop" onClick={()=>setPaymentDialog(false)}><section className="payment-modal" onClick={e=>e.stopPropagation()}><button className="payment-modal-close" onClick={()=>setPaymentDialog(false)}>×</button><p className="eyebrow">QORVÉLI / PAYMENT</p><h2>Complete your <i>payment.</i></h2><p className="payment-modal-method">Selected method: <b>{checkout.payment}</b></p>{checkout.payment==='Cash on delivery'?<><p className="payment-modal-copy">Your order total is <b>{money(total)}</b>. You will pay the delivery person when your parcel arrives.</p><button className="dark-button" disabled={checkoutBusy} onClick={()=>{setPaymentDialog(false);placeOrder({preventDefault:()=>{}})}}>{checkoutBusy?'PLACING ORDER...':'CONFIRM CASH ON DELIVERY ORDER'}</button></>:<><div className="payment-not-ready"><b>Online payment is not connected yet.</b><p>We need the merchant account and gateway credentials for EasyPaisa, JazzCash, NayaPay, SadaPay, Bank transfer and Google Pay. No payment has been taken and no order has been placed.</p></div><button className="dark-button" onClick={()=>setPaymentDialog(false)}>GO BACK</button></>}<small className="payment-modal-foot">Your order is only confirmed after a valid payment confirmation, or COD confirmation.</small></section></div>}
    {notice&&!drawer&&<div className="toast">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
  </div>;
}
