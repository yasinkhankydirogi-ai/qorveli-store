import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
/* TIK 2: live design studio v2 */
.studio{position:relative;background:#06070d;color:#f4f1ea;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(320px,1fr);gap:clamp(20px,3.5vw,54px);padding:clamp(36px,5vw,70px) 4%;overflow:hidden;align-items:start}
.studio-mist{position:absolute;inset:-25%;background:radial-gradient(circle at 28% 45%,var(--tee),transparent 42%),radial-gradient(circle at 78% 70%,rgba(184,150,74,.55),transparent 38%),radial-gradient(circle at 60% 10%,var(--glow),transparent 30%);opacity:.34;filter:blur(64px);transition:opacity .6s;animation:mistMove 14s ease-in-out infinite alternate;pointer-events:none}
@keyframes mistMove{to{transform:translate(4%,3%) scale(1.08)}}
.studio-left,.studio-panel{position:relative;z-index:1;min-width:0}
.studio-kicker{font-size:10px;letter-spacing:3px;color:#b8a78e;margin:0 0 14px}
.studio-left h2{font:800 clamp(34px,5.4vw,78px)/.95 'DM Sans',sans-serif;letter-spacing:-.03em;margin:0 0 20px}
.studio-left h2 i{font-family:'Playfair Display',serif;font-weight:400;color:#a8d58a}
.studio-views{display:inline-flex;gap:4px;background:rgba(255,255,255,.08);padding:4px;border-radius:30px}
.studio-views button{background:none;border:0;color:#cfcabf;padding:8px 18px;border-radius:30px;font-size:10px;letter-spacing:1.4px;cursor:pointer;transition:background .25s,color .25s}
.studio-views button.on{background:#f4f1ea;color:#111}
.ls-stage{position:relative;height:clamp(360px,50vw,540px);display:grid;place-items:center;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.ls-stage:active{cursor:grabbing}
.ls-beam{position:absolute;top:0;left:50%;width:64%;height:92%;transform:translateX(-50%);background:linear-gradient(to bottom,rgba(var(--beam),.42),rgba(var(--beam),.05) 80%,transparent);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);filter:blur(8px);pointer-events:none;transition:background .6s}
.ls-hanger{position:absolute;top:0;left:50%;transform:translateX(-50%);z-index:3;pointer-events:none;opacity:.9}
.ls-float{display:grid;place-items:center;width:100%;margin-top:34px;animation:teeFloat 5.5s ease-in-out infinite}
@keyframes teeFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
.ls-persp{perspective:1100px;width:min(72%,400px)}
.ls-spin{position:relative;width:100%;aspect-ratio:1;transform-style:preserve-3d;will-change:transform}
.ls-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.ls-face.b{transform:rotateY(180deg)}
.ls-face.off{pointer-events:none}
.ls-svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 26px 22px rgba(0,0,0,.5))}
.ls-ring{position:absolute;bottom:2%;left:50%;transform:translateX(-50%);width:min(76%,420px);height:40px;border-radius:50%;border:2px solid var(--glow);box-shadow:0 0 30px var(--glow),inset 0 0 22px var(--glow),0 0 70px -10px var(--glow);opacity:.9;pointer-events:none;transition:border-color .6s,box-shadow .6s}
.ls-hint{position:absolute;right:0;bottom:-4px;font-size:9px;letter-spacing:2px;color:#8d877a;pointer-events:none}
.ls-rail{margin-top:26px;position:relative;z-index:2}
.ls-rail>small{display:block;font-size:9px;letter-spacing:3px;color:#8d877a;margin-bottom:10px}
.ls-rail>div{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px}
.ls-rail>div::-webkit-scrollbar{display:none}
.ls-rail button{flex:0 0 clamp(92px,12vw,118px);background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:10px 8px;color:#e9e4d8;cursor:pointer;display:grid;gap:4px;justify-items:center;transition:background .25s,border-color .25s,transform .25s}
.ls-rail button:hover{transform:translateY(-3px);background:rgba(255,255,255,.1)}
.ls-rail button.on{border-color:#f0d58a;background:rgba(240,213,138,.12)}
.ls-rail svg{width:54px;height:54px}.ls-rail b{font-size:10px;font-weight:600}.ls-rail span{font-size:9px;color:#9a9486}
.studio-panel{background:rgba(10,11,18,.78);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.1);padding:22px;border-radius:8px;display:flex;flex-direction:column}
.studio-panel h3{font:700 22px 'DM Sans',sans-serif;margin:0 0 4px}.studio-panel>small{font-size:10px;color:#8d877a;letter-spacing:.4px}
.sp-tabs{display:flex;gap:2px;margin:16px 0 12px;border-bottom:1px solid rgba(255,255,255,.1);overflow-x:auto;scrollbar-width:none}
.sp-tabs::-webkit-scrollbar{display:none}
.sp-tabs button{background:none;border:0;color:#8d877a;padding:10px 11px;font-size:11px;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap}
.sp-tabs button.on{color:#fff;border-color:#f0d58a}
.sp-scroll{height:clamp(250px,36vh,360px);overflow-y:auto;padding-right:4px;margin-bottom:12px;scrollbar-width:thin}
.ls-lab{font-size:9px;letter-spacing:2px;color:#8d877a;margin:14px 0 8px}
.ls-lab:first-child{margin-top:2px}
.sw-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.sw-grid button{aspect-ratio:1;border-radius:50%;border:2px solid rgba(255,255,255,.2);cursor:pointer;transition:transform .2s}
.sw-grid button:hover{transform:scale(1.1)}.sw-grid button.on{border-color:#f0d58a;box-shadow:0 0 0 3px rgba(240,213,138,.35)}
.sw-grid.cust{margin-top:12px;grid-template-columns:repeat(6,1fr)}
.ls-cf{display:flex;align-items:center;gap:10px;margin:8px 0}
.ls-cf>span{font-size:11px;color:#bdb8ad;min-width:84px}
.ls-rainbow{width:38px;height:38px;border-radius:50%;background:conic-gradient(#f33,#ff0,#3f3,#0ff,#33f,#f3f,#f33);display:block;position:relative;overflow:hidden;cursor:pointer;flex:0 0 auto;border:2px solid rgba(255,255,255,.4)}
.ls-rainbow input{position:absolute;inset:-8px;width:60px;height:60px;opacity:0;cursor:pointer}
.ls-hex{width:96px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;padding:9px;font-size:12px;letter-spacing:1px;text-transform:uppercase;outline:0}
.ls-mini{background:none;border:1px dashed rgba(255,255,255,.3);color:#cfcabf;padding:8px 12px;font-size:11px;cursor:pointer;margin-top:6px}
.ls-add{width:100%;background:#f0d58a;color:#111;border:0;padding:12px;font:700 11px 'DM Sans',sans-serif;letter-spacing:1.8px;cursor:pointer;margin-bottom:10px}
.ls-ta{width:100%;box-sizing:border-box;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;padding:10px;font-size:13px;outline:0;resize:vertical;margin-bottom:8px;font-family:inherit}
.ls-tog{display:flex;gap:6px;margin-bottom:6px}
.ls-tog button,.gfx-row button{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#e9e4d8;padding:9px 14px;font-size:12px;cursor:pointer;border-radius:4px}
.ls-tog button.on,.gfx-row button.on{background:#f0d58a;color:#111;border-color:#f0d58a}
.gfx-row{display:flex;gap:8px;flex-wrap:wrap}
.ls-sl{display:grid;grid-template-columns:70px 1fr 46px;align-items:center;gap:10px;font-size:11px;color:#bdb8ad;margin:7px 0}
.ls-sl input{width:100%;accent-color:#f0d58a}.ls-sl b{font-weight:500;text-align:right;color:#fff;font-size:11px}
.ls-search,.ls-gf input{width:100%;box-sizing:border-box;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;padding:10px;font-size:12px;outline:0}
.ls-fonts{display:grid;grid-template-columns:1fr 1fr;gap:6px;max-height:190px;overflow-y:auto;margin-top:8px;padding-right:4px}
.ls-fonts button{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#f4f1ea;padding:9px 8px;font-size:15px;cursor:pointer;text-align:left;border-radius:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ls-fonts button.on{border-color:#f0d58a;background:rgba(240,213,138,.16)}
.ls-gf{display:flex;gap:8px}.ls-gf button{background:#f4f1ea;color:#111;border:0;padding:0 16px;font-size:11px;font-weight:700;cursor:pointer}
.ls-gm{display:block;color:#a8d58a;font-size:11px;margin-top:6px}
.ls-row2{display:flex;gap:8px;margin-top:12px}
.ls-row2 button{flex:1;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#e9e4d8;padding:10px;font-size:11px;cursor:pointer}
.ls-row2 button.danger,.ls-ly button.danger{color:#ff8e86;border-color:rgba(255,142,134,.4)}
.ls-empty{font-size:12px;line-height:1.7;color:#9a9486;margin:10px 0}
.ls-drop{border:1.5px dashed rgba(240,213,138,.55);border-radius:8px;padding:20px 12px;text-align:center;cursor:pointer;display:grid;gap:6px;background:rgba(240,213,138,.05);transition:background .25s}
.ls-drop.on,.ls-drop:hover{background:rgba(240,213,138,.14)}
.ls-drop b{font-size:13px;color:#f0d58a}.ls-drop span{font-size:10px;color:#9a9486}
.ls-shapes{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.ls-shapes button{aspect-ratio:1;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:6px;cursor:pointer;display:grid;place-items:center;transition:background .2s,transform .2s}
.ls-shapes button:hover{background:rgba(240,213,138,.2);transform:translateY(-2px)}
.ls-layers{display:grid;gap:6px}
.ls-ly{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);padding:8px;border-radius:6px;cursor:pointer}
.ls-ly.on{border-color:#f0d58a;background:rgba(240,213,138,.12)}
.ls-ic{width:22px;text-align:center;color:#f0d58a}
.ls-nm{flex:1;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ls-nm small{margin-left:8px;color:#8d877a;font-size:9px;text-transform:uppercase}
.ls-ly button{background:none;border:1px solid rgba(255,255,255,.18);color:#cfcabf;width:26px;height:26px;cursor:pointer;font-size:12px;border-radius:4px}
.ls-qty{display:inline-flex;align-items:center;border:1px solid rgba(255,255,255,.2)}
.ls-qty button{width:40px;height:40px;background:none;border:0;color:#fff;font-size:16px;cursor:pointer}.ls-qty span{min-width:40px;text-align:center}
.sp-sum,.sp-total{display:flex;justify-content:space-between;font-size:12px;color:#bdb8ad;padding:5px 0}
.sp-total{border-top:1px solid rgba(255,255,255,.14);margin-top:8px;padding-top:12px;font-size:14px;color:#fff}.sp-total b{font-size:20px;color:#f0d58a}
.sp-act{display:flex;gap:10px;margin-top:14px}
.sp-reset{background:none;border:1px solid rgba(255,255,255,.25);color:#cfcabf;padding:0 18px;cursor:pointer;font-size:11px}
.sp-req{flex:1;background:#f0d58a;color:#111;border:0;padding:15px;font:700 11px 'DM Sans',sans-serif;letter-spacing:1.8px;cursor:pointer;transition:background .25s}.sp-req:hover{background:#fff}
@media(max-width:900px){.studio{grid-template-columns:1fr}.sp-scroll{height:auto;max-height:420px}.ls-hint{display:none}}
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
/* QORVÉLI / Men's garment rail polish */
.rail{background:linear-gradient(180deg,#eeece6 0%,#e3e0d8 100%)}
.rail-head p{color:#766f62;font-weight:600}
.rail-bar{height:7px;background:linear-gradient(180deg,#77746d,#292824 55%,#11110f);border:1px solid rgba(255,255,255,.25);box-shadow:0 9px 16px rgba(0,0,0,.22)}
.rail-row{gap:clamp(10px,2.2vw,34px)}
.rail-item{filter:blur(2px) saturate(.72);opacity:.52}
.rail-item.on{filter:none;opacity:1;animation:railSwing 4.5s ease-in-out infinite}
.rail-item .hanger{width:54px;height:36px;overflow:visible;filter:drop-shadow(0 2px 1px rgba(0,0,0,.18))}
.rail-item img{border:1px solid rgba(35,33,29,.12);box-shadow:0 22px 32px -12px rgba(0,0,0,.32)}
.rtag{font-size:11px;font-weight:700;color:#24221e;border-color:#c8c1b4;padding:7px 10px}
.rail-cap{padding-top:30px}
.rail-cap b{letter-spacing:1.8px}
.rail-cap small{font-size:12px;color:#555148}
.rail-cap button{font-weight:700;transition:background .25s,color .25s,transform .25s}
.rail-cap button:hover{transform:translateY(-2px)}
@media(max-width:700px){.rail-row{justify-content:flex-start;padding:0 8%;}.rail-item.on{flex-basis:48vw}.rail-item:not(.on){flex-basis:17vw}.rail-item .hanger{width:42px;height:30px}}
@media(prefers-reduced-motion:reduce){.rail-item.on,.rtag,.orange-band div{animation:none}}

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

// ===== Live design studio (v2: 3D stage, garment rail, custom logos / fonts / colours) =====
const STUDIO = { text: 500, graphic: 500 };
const GARMENTS = [
  { id: 'classic', name: 'Classic Tee', price: 4500, path: 'M90 20 L120 30 Q150 52 180 30 L210 20 L272 62 L246 102 L216 86 L216 272 L84 272 L84 86 L54 102 L28 62 Z', collar: 'M120 30 Q150 58 180 30' },
  { id: 'oversized', name: 'Oversized Tee', price: 4500, path: 'M76 22 L118 32 Q150 54 182 32 L224 22 L294 78 L264 122 L228 100 L236 278 L64 278 L72 100 L36 122 L6 78 Z', collar: 'M118 32 Q150 60 182 32' },
  { id: 'vneck', name: 'V-Neck', price: 4500, path: 'M90 20 L120 30 L150 80 L180 30 L210 20 L272 62 L246 102 L216 86 L216 272 L84 272 L84 86 L54 102 L28 62 Z', collar: 'M120 30 L150 80 L180 30' },
  { id: 'long', name: 'Long Sleeve', price: 4500, path: 'M92 22 L120 32 Q150 54 180 32 L208 22 L262 48 L296 246 L264 256 L226 122 L216 108 L216 272 L84 272 L84 108 L74 122 L36 256 L4 246 L38 48 Z', collar: 'M120 32 Q150 60 180 32' },
  { id: 'tank', name: 'Tank Top', price: 4500, path: 'M106 22 L124 24 Q150 70 176 24 L194 22 L220 92 L216 128 L218 272 L82 272 L84 128 L80 92 Z', collar: 'M124 24 Q150 70 176 24' }
];
const SWATCHES = [['#ffffff','White'],['#e8e2d4','Bone'],['#c9b99d','Sand'],['#171714','Black'],['#2b3a55','Navy'],['#5a6b4b','Olive'],['#8c3a32','Brick'],['#b8a78e','Oat'],['#9cc3d8','Sky'],['#e0a43a','Amber']];
const FONT_LIST = ['Playfair Display','DM Sans','Bebas Neue','Anton','Oswald','Montserrat','Poppins','Raleway','Lobster','Pacifico','Dancing Script','Great Vibes','Satisfy','Caveat','Permanent Marker','Bangers','Righteous','Orbitron','Press Start 2P','Special Elite','Cinzel','Abril Fatface','Archivo Black','Black Ops One','Bungee','Lilita One','Monoton','Rubik Mono One','Shrikhand','Syne','Space Mono','Playball','Yellowtail','Sacramento','Alfa Slab One','Chakra Petch','Audiowide','Creepster','Cormorant Garamond','Josefin Sans','Lora','Merriweather','Roboto Slab','Amatic SC','Indie Flower','Gloria Hallelujah','Rock Salt','Russo One','Staatliches','Teko','Titan One','Ultra','Zilla Slab','Noto Nastaliq Urdu','Aref Ruqaa','Amiri','Lateef'];
const SYS_FONTS = ['Arial','Georgia','Impact','Courier New','Times New Roman','Verdana'];
const SHAPES = ['Star','Bolt','Heart','Sun','Peak','Circle','Ring','Diamond','Triangle','Cross','Wave','Arrow'];
const hexOk = h => /^#[0-9a-f]{6}$/i.test(h);
const lumOf = hex => { const h = hex.replace('#', ''); return (parseInt(h.slice(0, 2), 16) * 299 + parseInt(h.slice(2, 4), 16) * 587 + parseInt(h.slice(4, 6), 16) * 114) / 1000; };
const mixWhite = (hex, t) => { const h = hex.replace('#', ''); const c = i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - t) + 255 * t).toString(16).padStart(2, '0'); return '#' + c(0) + c(2) + c(4); };
const rgbOf = hex => { const h = hex.replace('#', ''); return parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16); };
let LID = 1;
const nid = () => 'L' + (LID++) + Date.now().toString(36).slice(-3);
const fontCss = f => '"' + f + '", sans-serif';
const loadFont = (name, cb) => {
  const id = 'gf-' + name.replace(/\s+/g, '-');
  if (document.getElementById(id)) { cb && cb(true); return; }
  const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(name).replace(/%20/g, '+') + '&display=swap';
  l.onload = () => cb && cb(true); l.onerror = () => { l.remove(); cb && cb(false); };
  document.head.appendChild(l);
};
function ShapeGlyph({ k, fill }) {
  const st = { fill, stroke: 'none' };
  if (k === 'Star') return <polygon style={st} points="0,-30 8.8,-12 28.5,-9.3 14.2,4.6 17.6,24.3 0,15 -17.6,24.3 -14.2,4.6 -28.5,-9.3 -8.8,-12" />;
  if (k === 'Bolt') return <polygon style={st} points="6,-32 -16,4 -2,4 -8,32 18,-8 2,-8" />;
  if (k === 'Heart') return <path style={st} d="M0 26 C-34 2 -26 -28 -8 -24 C-3 -23 0 -18 0 -18 C0 -18 3 -23 8 -24 C26 -28 34 2 0 26Z" />;
  if (k === 'Sun') return <g><circle r="12" style={st} />{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <line key={a} x1={Math.cos(a * Math.PI / 180) * 19} y1={Math.sin(a * Math.PI / 180) * 19} x2={Math.cos(a * Math.PI / 180) * 30} y2={Math.sin(a * Math.PI / 180) * 30} stroke={fill} strokeWidth="4" strokeLinecap="round" />)}</g>;
  if (k === 'Peak') return <polygon style={st} points="-30,22 -6,-18 8,4 18,-10 34,22" />;
  if (k === 'Circle') return <circle r="26" style={st} />;
  if (k === 'Ring') return <circle r="22" fill="none" stroke={fill} strokeWidth="7" />;
  if (k === 'Diamond') return <polygon style={st} points="0,-30 24,0 0,30 -24,0" />;
  if (k === 'Triangle') return <polygon style={st} points="0,-28 28,22 -28,22" />;
  if (k === 'Cross') return <polygon style={st} points="-8,-28 8,-28 8,-8 28,-8 28,8 8,8 8,28 -8,28 -8,8 -28,8 -28,-8 -8,-8" />;
  if (k === 'Wave') return <path d="M-30 0 Q-20 -14 -10 0 T10 0 T30 0" fill="none" stroke={fill} strokeWidth="6" strokeLinecap="round" />;
  if (k === 'Arrow') return <polygon style={st} points="-30,-6 6,-6 6,-18 30,0 6,18 6,6 -30,6" />;
  return null;
}
function LayerBody({ L, pid }) {
  if (L.kind === 'img') return <image href={L.src} x={-L.w / 2} y={-L.h / 2} width={L.w} height={L.h} opacity={L.opacity} preserveAspectRatio="xMidYMid meet" />;
  if (L.kind === 'shape') return <g opacity={L.opacity}><ShapeGlyph k={L.shape} fill={L.color} /></g>;
  const lines = L.text.split('\n');
  const st = { fontFamily: fontCss(L.font), fontSize: L.size, fontWeight: L.bold ? 700 : 400, fontStyle: L.italic ? 'italic' : 'normal', letterSpacing: L.spacing, textDecoration: L.underline ? 'underline' : 'none', paintOrder: 'stroke', filter: L.shadow ? 'drop-shadow(1.5px 2px 1.5px rgba(0,0,0,.55))' : 'none' };
  const common = { fill: L.color, stroke: L.outline ? L.outlineColor : 'none', strokeWidth: L.outline, strokeLinejoin: 'round', opacity: L.opacity, style: st, textAnchor: 'middle' };
  if (L.arc && lines.length === 1) {
    const r = Math.max(46, 9000 / Math.abs(L.arc)); const up = L.arc > 0;
    const d = up ? 'M ' + (-r) + ' 0 A ' + r + ' ' + r + ' 0 0 1 ' + r + ' 0' : 'M ' + (-r) + ' 0 A ' + r + ' ' + r + ' 0 0 0 ' + r + ' 0';
    return <g transform={'translate(0 ' + (up ? r : -r) + ')'}><defs><path id={pid} d={d} /></defs><text {...common}><textPath href={'#' + pid} startOffset="50%">{lines[0]}</textPath></text></g>;
  }
  return <text {...common} dominantBaseline="central">{lines.map((ln, i) => <tspan key={i} x="0" y={(i - (lines.length - 1) / 2) * L.size * 1.15}>{ln || ' '}</tspan>)}</text>;
}
// One printable face (front or back) of the garment
function Face({ side, garment, color, layers, selId, editable, onSelect, onPatch, svgRef, tick }) {
  const [box, setBox] = useState(null);
  const sel = layers.find(l => l.id === selId && l.side === side);
  useLayoutEffect(() => {
    if (!sel || !svgRef.current) { setBox(null); return; }
    const el = svgRef.current.querySelector('[data-lid="' + sel.id + '"]');
    if (el) { try { const b = el.getBBox(); setBox({ x: b.x, y: b.y, w: b.width, h: b.height }); } catch (e) {} }
  }, [sel, tick]);
  const toWorld = ev => { const r = svgRef.current.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 300, (ev.clientY - r.top) / r.height * 300]; };
  const listen = mv => { const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); };
  const startMove = (e, L) => {
    if (!editable) return;
    e.stopPropagation(); onSelect(L.id);
    const k = 300 / svgRef.current.getBoundingClientRect().width; const sx = e.clientX, sy = e.clientY, ox = L.x, oy = L.y;
    listen(ev => onPatch(L.id, { x: Math.max(0, Math.min(300, ox + (ev.clientX - sx) * k)), y: Math.max(0, Math.min(300, oy + (ev.clientY - sy) * k)) }));
  };
  const startScale = e => {
    e.stopPropagation(); const cd = Math.hypot(box.x + box.w + 4, box.y + box.h + 4) || 1; const id = sel.id, cx = sel.x, cy = sel.y;
    listen(ev => { const [px, py] = toWorld(ev); onPatch(id, { s: Math.max(0.15, Math.min(6, Math.hypot(px - cx, py - cy) / cd)) }); });
  };
  const startRot = e => {
    e.stopPropagation(); const phi = Math.atan2(box.y - 18 / sel.s, box.x + box.w / 2); const id = sel.id, cx = sel.x, cy = sel.y;
    listen(ev => { const [px, py] = toWorld(ev); let a = (Math.atan2(py - cy, px - cx) - phi) * 180 / Math.PI; a = ((a + 540) % 360) - 180; onPatch(id, { rot: Math.round(a) }); });
  };
  const tf = L => 'translate(' + L.x + ' ' + L.y + ') rotate(' + L.rot + ') scale(' + L.s + ')';
  return <svg ref={svgRef} className="ls-svg" viewBox="0 0 300 300">
    <defs>
      <clipPath id={'cp-' + side}><path d={garment.path} /></clipPath>
      <linearGradient id={'sh-' + side} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".22" /><stop offset=".5" stopColor="#fff" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".26" /></linearGradient>
    </defs>
    <path d={garment.path} fill={color} />
    <g clipPath={'url(#cp-' + side + ')'}>
      {layers.filter(l => l.side === side).map(L => <g key={L.id} transform={tf(L)} style={{ cursor: editable ? 'move' : 'default' }} onPointerDown={e => startMove(e, L)}>
        <g data-lid={L.id}><LayerBody L={L} pid={'arc-' + side + L.id} /></g>
        {sel && sel.id === L.id && box && <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="transparent" />}
      </g>)}
    </g>
    <path d={garment.path} fill={'url(#sh-' + side + ')'} pointerEvents="none" />
    <path d={garment.collar} fill="none" stroke={lumOf(color) > 140 ? '#000' : '#fff'} strokeOpacity=".22" strokeWidth="4" pointerEvents="none" />
    {editable && sel && box && <g transform={tf(sel)}>
      <rect x={box.x - 4} y={box.y - 4} width={box.w + 8} height={box.h + 8} fill="none" stroke="#f0d58a" strokeWidth={1.2 / sel.s} strokeDasharray={(4 / sel.s) + ' ' + (3 / sel.s)} pointerEvents="none" />
      <line x1={box.x + box.w / 2} y1={box.y - 4} x2={box.x + box.w / 2} y2={box.y - 18 / sel.s} stroke="#f0d58a" strokeWidth={1 / sel.s} pointerEvents="none" />
      <circle cx={box.x + box.w / 2} cy={box.y - 18 / sel.s} r={5.5 / sel.s} fill="#f0d58a" style={{ cursor: 'grab' }} onPointerDown={startRot} />
      <circle cx={box.x + box.w + 4} cy={box.y + box.h + 4} r={6 / sel.s} fill="#fff" stroke="#f0d58a" strokeWidth={1.6 / sel.s} style={{ cursor: 'nwse-resize' }} onPointerDown={startScale} />
    </g>}
  </svg>;
}
function Slider({ label, value, min, max, step = 1, onChange, unit = '' }) {
  return <label className="ls-sl"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} /><b>{Math.round(value * 10) / 10}{unit}</b></label>;
}
function ColorField({ value, onChange, label }) {
  const [txt, setTxt] = useState(value);
  useEffect(() => { setTxt(value); }, [value]);
  return <div className="ls-cf">{label && <span>{label}</span>}<label className="ls-rainbow"><input type="color" value={value} onChange={e => onChange(e.target.value)} /></label><input className="ls-hex" value={txt} maxLength={7} onChange={e => { setTxt(e.target.value); const v = e.target.value.startsWith('#') ? e.target.value : '#' + e.target.value; if (hexOk(v)) onChange(v.toLowerCase()); }} /></div>;
}
function DesignStudio({ money, notify }) {
  const [gid, setGid] = useState('classic');
  const [color, setColor] = useState('#171714');
  const [customs, setCustoms] = useState([]);
  const [layers, setLayers] = useState(() => [
    { id: nid(), side: 'front', kind: 'text', x: 150, y: 178, rot: 0, s: 1, text: 'QORVÉLI', font: 'Playfair Display', size: 30, color: '#f4f1ea', bold: true, italic: false, underline: false, spacing: 2, outline: 0, outlineColor: '#000000', shadow: false, opacity: 1, arc: 0 },
    { id: nid(), side: 'front', kind: 'shape', x: 150, y: 120, rot: 0, s: 1, shape: 'Star', color: '#f0d58a', opacity: 1 }
  ]);
  const [selId, setSelId] = useState(null);
  const [tab, setTab] = useState('Colour');
  const [size, setSize] = useState('M');
  const [qty, setQty] = useState(1);
  const [mode, setMode] = useState('front');
  const [side, setSide] = useState('front');
  const [settled, setSettled] = useState(true);
  const [fq, setFq] = useState('');
  const [gfont, setGfont] = useState('');
  const [gmsg, setGmsg] = useState('');
  const [tick, setTick] = useState(0);
  const [drop, setDrop] = useState(false);
  const garment = GARMENTS.find(g => g.id === gid);
  const spinRef = useRef(null), fRef = useRef(null), bRef = useRef(null), fileRef = useRef(null), fontsOn = useRef(false);
  const R = useRef({ y: 0, vel: 0, auto: false, drag: false, target: null, settled: true, side: 'front' });

  useEffect(() => {
    let raf;
    const loop = () => {
      const r = R.current;
      if (!r.drag) {
        if (r.auto) r.y += 0.7;
        else if (Math.abs(r.vel) > 0.05) { r.y += r.vel; r.vel *= 0.93; }
        else { r.vel = 0; const t = r.target != null ? r.target : Math.round(r.y / 180) * 180; const d = t - r.y; r.y = Math.abs(d) < 0.05 ? t : r.y + d * 0.14; }
      }
      if (spinRef.current) spinRef.current.style.transform = 'rotateY(' + r.y + 'deg)';
      const ang = ((r.y % 360) + 360) % 360;
      const sd = (ang < 90 || ang > 270) ? 'front' : 'back';
      const near = Math.min(ang % 180, 180 - (ang % 180)) < 5;
      const st = !r.auto && !r.drag && Math.abs(r.vel) < 0.05 && near;
      if (st !== r.settled) { r.settled = st; setSettled(st); }
      if (sd !== r.side) { r.side = sd; setSide(sd); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => { if (settled && mode !== '360') setMode(side); }, [settled, side]);
  useEffect(() => {
    const k = e => { if ((e.key === 'Delete' || e.key === 'Backspace') && selId && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { setLayers(ls => ls.filter(l => l.id !== selId)); setSelId(null); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [selId]);
  useEffect(() => {
    if (tab === 'Text' && !fontsOn.current) { fontsOn.current = true; FONT_LIST.forEach(f => loadFont(f)); setTimeout(() => setTick(t => t + 1), 1500); }
  }, [tab]);

  const setView = m => {
    const r = R.current; r.vel = 0;
    if (m === '360') r.auto = true;
    else { r.auto = false; r.target = m === 'front' ? Math.round(r.y / 360) * 360 : Math.round((r.y - 180) / 360) * 360 + 180; }
    setMode(m);
  };
  const stageDown = e => {
    const r = R.current; r.drag = true; r.target = null; r.vel = 0;
    let lx = e.clientX; const sx = e.clientX, sy = e.clientY;
    const mv = ev => { const dx = ev.clientX - lx; lx = ev.clientX; r.y += dx * 0.55; r.vel = dx * 0.55; };
    const up = ev => { r.drag = false; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) setSelId(null); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  };
  const patch = (id, p) => setLayers(ls => ls.map(l => l.id === id ? { ...l, ...p } : l));
  const sel = layers.find(l => l.id === selId);
  const curSide = () => R.current.side;
  const ink = lumOf(color) > 140 ? '#171714' : '#f4f1ea';
  const addText = () => {
    if (mode === '360') setView(curSide());
    const L = { id: nid(), side: curSide(), kind: 'text', x: 150, y: 150, rot: 0, s: 1, text: 'YOUR TEXT', font: 'Bebas Neue', size: 34, color: ink, bold: false, italic: false, underline: false, spacing: 1, outline: 0, outlineColor: '#000000', shadow: false, opacity: 1, arc: 0 };
    setLayers(ls => [...ls, L]); setSelId(L.id); setTab('Text');
  };
  const addShape = k => { if (mode === '360') setView(curSide()); const L = { id: nid(), side: curSide(), kind: 'shape', x: 150, y: 140, rot: 0, s: 1, shape: k, color: ink, opacity: 1 }; setLayers(ls => [...ls, L]); setSelId(L.id); };
  const addImage = file => {
    if (!file) return;
    if (!/^image\//.test(file.type)) { notify('Please choose an image file (PNG, JPG, SVG, WEBP).'); return; }
    if (file.size > 6 * 1024 * 1024) { notify('That image is larger than 6 MB. Please use a smaller file.'); return; }
    const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => { const w = 100, h = Math.max(10, w * (im.naturalHeight || 100) / (im.naturalWidth || 100)); if (mode === '360') setView(curSide()); const L = { id: nid(), side: curSide(), kind: 'img', x: 150, y: 150, rot: 0, s: 1, src: fr.result, w, h, opacity: 1, name: file.name }; setLayers(ls => [...ls, L]); setSelId(L.id); setTab('Graphics'); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  };
  const dup = id => { const L = layers.find(l => l.id === id); if (!L) return; const c = { ...L, id: nid(), x: Math.min(290, L.x + 12), y: Math.min(290, L.y + 12) }; setLayers(ls => [...ls, c]); setSelId(c.id); };
  const del = id => { setLayers(ls => ls.filter(l => l.id !== id)); setSelId(null); };
  const move = (id, d) => setLayers(ls => { const i = ls.findIndex(l => l.id === id); const j = i + d; if (j < 0 || j >= ls.length) return ls; const c = [...ls]; [c[i], c[j]] = [c[j], c[i]]; return c; });
  const pushCustom = c => { if (hexOk(c) && !SWATCHES.some(s => s[0] === c)) setCustoms(cs => [c, ...cs.filter(x => x !== c)].slice(0, 12)); };
  const addGoogleFont = () => {
    const n = gfont.trim(); if (!n) return; setGmsg('Loading…');
    loadFont(n, ok => { if (ok) { setGmsg('Added “' + n + '”'); if (sel && sel.kind === 'text') patch(sel.id, { font: n }); setTick(t => t + 1); } else setGmsg('Font not found on Google Fonts.'); });
  };
  const onDropFile = e => { e.preventDefault(); setDrop(false); addImage(e.dataTransfer.files && e.dataTransfer.files[0]); };
  const reset = () => { setGid('classic'); setColor('#171714'); setLayers([]); setSelId(null); setSize('M'); setQty(1); setView('front'); };
  const texts = layers.filter(l => l.kind === 'text' && l.text.trim()).length;
  const gfx = layers.filter(l => l.kind !== 'text').length;
  const unit = garment.price + texts * STUDIO.text + gfx * STUDIO.graphic;
  const total = unit * qty;
  const request = () => {
    const parts = layers.map(l => l.kind === 'text' ? ('Text "' + l.text.replace(/\n/g, ' ') + '" (' + l.font + ', ' + l.side + ')') : l.kind === 'img' ? ('Uploaded logo ' + (l.name || '') + ' (' + l.side + ')') : (l.shape + ' graphic (' + l.side + ')'));
    const msg = 'Custom design request — ' + garment.name + ', colour ' + color + ', size ' + size + ', qty ' + qty + '. ' + (parts.length ? parts.join('; ') + '. ' : '') + 'Estimated ' + money(total) + '.' + (layers.some(l => l.kind === 'img') ? ' I will send my logo file in this chat.' : '');
    if (CONTACT.whatsapp) window.open('https://wa.me/' + CONTACT.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    else notify('Custom orders open soon. Design noted: ' + garment.name + ', ' + size + ', ' + money(total) + '.');
  };
  const lum = lumOf(color);
  const glow = lum < 70 ? '#f0d58a' : mixWhite(color, 0.3);
  const mist = lum < 60 ? '#39406a' : color;
  const faceProps = { garment, color, layers, selId, onSelect: setSelId, onPatch: patch, tick };
  const fl = fq.trim().toLowerCase();
  const allFonts = [...FONT_LIST, ...SYS_FONTS].filter(f => !fl || f.toLowerCase().includes(fl));
  const extraFonts = []; // custom google fonts are selected directly after adding
  return <section className="studio" style={{ '--tee': mist, '--glow': glow, '--beam': rgbOf(lum < 70 ? '#f0d58a' : color) }}>
    <div className="studio-mist"></div>
    <div className="studio-left">
      <p className="studio-kicker">✦ LIVE DESIGN STUDIO</p>
      <h2>Your piece,<br/><i>made yours.</i></h2>
      <div className="studio-views">{[['front', 'Front'], ['back', 'Back'], ['360', '360°']].map(v => <button key={v[0]} className={mode === v[0] ? 'on' : ''} onClick={() => setView(v[0])}>{v[1]}</button>)}</div>
      <div className="ls-stage" onPointerDown={stageDown}>
        <div className="ls-beam"></div>
        <svg className="ls-hanger" width="60" height="64" viewBox="0 0 60 64" fill="none" stroke="#cfcabf" strokeWidth="2"><path d="M30 0 V16 M30 16 c0-6 8-6 8 0 s-6 5-8 9 L6 46 h48 L30 25"/></svg>
        <div className="ls-float"><div className="ls-persp"><div className="ls-spin" ref={spinRef}>
          <div className={'ls-face f' + (side === 'front' ? '' : ' off')}><Face side="front" svgRef={fRef} editable={settled && side === 'front'} {...faceProps} /></div>
          <div className={'ls-face b' + (side === 'back' ? '' : ' off')}><Face side="back" svgRef={bRef} editable={settled && side === 'back'} {...faceProps} /></div>
        </div></div></div>
        <div className="ls-ring"></div>
        <div className="ls-hint">{mode === '360' ? 'AUTO-ROTATING · DRAG TO TAKE CONTROL' : settled ? 'DRAG THE SHIRT TO ROTATE · DRAG A DESIGN TO MOVE IT' : 'DRAG TO ROTATE'}</div>
      </div>
      <div className="ls-rail"><small>THE RAIL</small><div>{GARMENTS.map(g => <button key={g.id} className={gid === g.id ? 'on' : ''} onClick={() => setGid(g.id)}>
        <svg viewBox="0 0 300 300"><path d={g.path} fill={color} stroke={lum < 60 ? '#ffffff55' : '#00000033'} strokeWidth="6" /></svg><b>{g.name}</b><span>{money(g.price)}</span></button>)}</div></div>
    </div>
    <div className="studio-panel">
      <h3>{garment.name}</h3><small>Custom printed · made to order (sample piece)</small>
      <div className="sp-tabs">{['Colour', 'Text', 'Graphics', 'Layers', 'Size'].map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      <div className="sp-scroll">
        {tab === 'Colour' && <>
          <p className="ls-lab">FABRIC COLOUR</p>
          <div className="sw-grid">{SWATCHES.map(c => <button key={c[0]} className={color === c[0] ? 'on' : ''} style={{ background: c[0] }} title={c[1]} onClick={() => setColor(c[0])} aria-label={c[1]}></button>)}</div>
          <p className="ls-lab">CUSTOM COLOUR — PICK ANY</p>
          <ColorField value={color} onChange={setColor} />
          <button className="ls-mini" onClick={() => pushCustom(color)}>＋ Save this colour</button>
          {customs.length > 0 && <div className="sw-grid cust">{customs.map(c => <button key={c} className={color === c ? 'on' : ''} style={{ background: c }} onClick={() => setColor(c)} aria-label={c}></button>)}</div>}
        </>}
        {tab === 'Text' && <>
          <button className="ls-add" onClick={addText}>＋ ADD TEXT</button>
          {sel && sel.kind === 'text' ? <>
            <textarea className="ls-ta" rows={2} value={sel.text} onChange={e => patch(sel.id, { text: e.target.value })} placeholder="Type your text (Enter = new line)" />
            <div className="ls-tog">{[['bold', 'B'], ['italic', 'I'], ['underline', 'U'], ['shadow', 'Shadow']].map(([k, t]) => <button key={k} className={sel[k] ? 'on' : ''} onClick={() => patch(sel.id, { [k]: !sel[k] })} style={k === 'bold' ? { fontWeight: 800 } : k === 'italic' ? { fontStyle: 'italic' } : k === 'underline' ? { textDecoration: 'underline' } : {}}>{t}</button>)}</div>
            <ColorField label="Text colour" value={sel.color} onChange={c => patch(sel.id, { color: c })} />
            <Slider label="Size" value={sel.size} min={10} max={100} onChange={v => patch(sel.id, { size: v })} />
            <Slider label="Spacing" value={sel.spacing} min={-2} max={20} onChange={v => patch(sel.id, { spacing: v })} />
            <Slider label="Curve" value={sel.arc} min={-100} max={100} onChange={v => patch(sel.id, { arc: v })} />
            <Slider label="Rotate" value={sel.rot} min={-180} max={180} onChange={v => patch(sel.id, { rot: v })} unit="°" />
            <Slider label="Opacity" value={sel.opacity} min={0.1} max={1} step={0.05} onChange={v => patch(sel.id, { opacity: v })} />
            <Slider label="Outline" value={sel.outline} min={0} max={6} step={0.5} onChange={v => patch(sel.id, { outline: v })} />
            {sel.outline > 0 && <ColorField label="Outline colour" value={sel.outlineColor} onChange={c => patch(sel.id, { outlineColor: c })} />}
            <p className="ls-lab">FONT — {sel.font}</p>
            <input className="ls-search" placeholder={'Search ' + (FONT_LIST.length + SYS_FONTS.length) + ' fonts…'} value={fq} onChange={e => setFq(e.target.value)} />
            <div className="ls-fonts">{allFonts.map(f => <button key={f} className={sel.font === f ? 'on' : ''} style={{ fontFamily: fontCss(f) }} onClick={() => patch(sel.id, { font: f })}>{f}</button>)}</div>
            <p className="ls-lab">ANY OTHER GOOGLE FONT</p>
            <div className="ls-gf"><input placeholder="e.g. Kaushan Script" value={gfont} onChange={e => setGfont(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addGoogleFont(); }} /><button onClick={addGoogleFont}>ADD</button></div>
            {gmsg && <small className="ls-gm">{gmsg}</small>}
            <div className="ls-row2"><button onClick={() => dup(sel.id)}>Duplicate</button><button className="danger" onClick={() => del(sel.id)}>Delete</button></div>
          </> : <p className="ls-empty">Tap <b>ADD TEXT</b>, or tap any text on the shirt to edit it. Drag it to move; use the round handles to turn and resize.</p>}
        </>}
        {tab === 'Graphics' && <>
          <div className={'ls-drop' + (drop ? ' on' : '')} onDragOver={e => { e.preventDefault(); setDrop(true); }} onDragLeave={() => setDrop(false)} onDrop={onDropFile} onClick={() => fileRef.current && fileRef.current.click()}>
            <b>⬆ Upload your own logo or design</b><span>PNG, JPG, SVG or WEBP · tap or drag a file here</span>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => { addImage(e.target.files[0]); e.target.value = ''; }} />
          </div>
          <p className="ls-lab">SHAPES &amp; ICONS</p>
          <div className="ls-shapes">{SHAPES.map(k => <button key={k} onClick={() => addShape(k)} title={k}><svg viewBox="-36 -36 72 72" width="34" height="34"><ShapeGlyph k={k} fill="#f4f1ea" /></svg></button>)}</div>
          {sel && sel.kind !== 'text' ? <>
            <p className="ls-lab">EDIT SELECTED {sel.kind === 'img' ? 'IMAGE' : 'SHAPE'}</p>
            {sel.kind === 'shape' && <ColorField label="Colour" value={sel.color} onChange={c => patch(sel.id, { color: c })} />}
            <Slider label="Size" value={sel.s} min={0.15} max={5} step={0.05} onChange={v => patch(sel.id, { s: v })} unit="×" />
            <Slider label="Rotate" value={sel.rot} min={-180} max={180} onChange={v => patch(sel.id, { rot: v })} unit="°" />
            <Slider label="Opacity" value={sel.opacity} min={0.1} max={1} step={0.05} onChange={v => patch(sel.id, { opacity: v })} />
            <div className="ls-row2"><button onClick={() => dup(sel.id)}>Duplicate</button><button className="danger" onClick={() => del(sel.id)}>Delete</button></div>
          </> : <p className="ls-empty">Your uploaded logo stays on this device and is only used for this preview.</p>}
        </>}
        {tab === 'Layers' && (layers.length ? <div className="ls-layers">{[...layers].reverse().map(L => <div key={L.id} className={'ls-ly' + (selId === L.id ? ' on' : '')} onClick={() => { setSelId(L.id); if (L.side !== side) setView(L.side); }}>
          <span className="ls-ic">{L.kind === 'text' ? 'T' : L.kind === 'img' ? '▣' : '✦'}</span><span className="ls-nm">{L.kind === 'text' ? (L.text.split('\n')[0] || 'Text') : L.kind === 'img' ? (L.name || 'Image') : L.shape}<small>{L.side}</small></span>
          <button onClick={e => { e.stopPropagation(); move(L.id, 1); }} aria-label="Bring forward">↑</button><button onClick={e => { e.stopPropagation(); move(L.id, -1); }} aria-label="Send back">↓</button><button onClick={e => { e.stopPropagation(); dup(L.id); }} aria-label="Duplicate">⧉</button><button className="danger" onClick={e => { e.stopPropagation(); del(L.id); }} aria-label="Delete">✕</button>
        </div>)}</div> : <p className="ls-empty">No designs yet. Add text, a shape, or upload your logo.</p>)}
        {tab === 'Size' && <>
          <p className="ls-lab">SIZE</p>
          <div className="gfx-row">{['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(s => <button key={s} className={size === s ? 'on' : ''} onClick={() => setSize(s)}>{s}</button>)}</div>
          <p className="ls-lab">QUANTITY</p>
          <div className="ls-qty"><button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button><span>{qty}</span><button onClick={() => setQty(q => Math.min(99, q + 1))}>＋</button></div>
        </>}
      </div>
      <div className="sp-sum"><span>{garment.name}</span><b>{money(garment.price)}</b></div>
      <div className="sp-sum"><span>Custom text × {texts}</span><b>{texts ? money(texts * STUDIO.text) : '—'}</b></div>
      <div className="sp-sum"><span>Graphics / logos × {gfx}</span><b>{gfx ? money(gfx * STUDIO.graphic) : '—'}</b></div>
      {qty > 1 && <div className="sp-sum"><span>Quantity</span><b>× {qty}</b></div>}
      <div className="sp-total"><span>Estimated total</span><b>{money(total)}</b></div>
      <div className="sp-act"><button className="sp-reset" onClick={reset}>Reset</button><button className="sp-req" onClick={request}>REQUEST THIS DESIGN ↗</button></div>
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
  const [page,setPage] = useState(() => window.location.pathname.replace(/\/+$/, '') === '/admin' ? 'admin' : 'shop');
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
    if(error){setCheckoutBusy(false);setCheckoutMessage(error.message||'Order could not be placed. Please try again.');return;}
    const order = Array.isArray(data)?data[0]:data;
    setCheckoutBusy(false);
    if(!order?.order_number){setCheckoutMessage('Order response incomplete. Please contact the store before retrying.');return;}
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
    {paymentDialog&&<div className="payment-modal-backdrop" onClick={()=>setPaymentDialog(false)}><section className="payment-modal" onClick={e=>e.stopPropagation()}><button className="payment-modal-close" onClick={()=>setPaymentDialog(false)}>×</button><p className="eyebrow">QORVÉLI / PAYMENT</p><h2>Complete your <i>payment.</i></h2><p className="payment-modal-method">Selected method: <b>{checkout.payment}</b></p>{checkout.payment==='Cash on delivery'?<><p className="payment-modal-copy">Your order total is <b>{money(total)}</b>. You will pay the delivery person when your parcel arrives.</p><button className="dark-button" disabled={checkoutBusy} onClick={()=>{setPaymentDialog(false);placeOrder({preventDefault:()=>{}})}}>{checkoutBusy?'PLACING ORDER...':'CONFIRM CASH ON DELIVERY ORDER'}</button></>:checkout.payment==='EasyPaisa'?<><div className="payment-not-ready"><b>Send your payment through EasyPaisa</b><p>Account name: <strong>Muhammad Yasin Khan</strong></p><p>EasyPaisa number: <strong>03417550905</strong></p><p>Order total: <strong>{money(total)}</strong></p><p>Transfer the exact amount to this account. Your order will be submitted for manual payment verification. Do not share your PIN or OTP.</p></div><button className="dark-button" disabled={checkoutBusy} onClick={()=>{setPaymentDialog(false);placeOrder({preventDefault:()=>{}})}}>{checkoutBusy?'SUBMITTING ORDER...':'I HAVE PAID · SUBMIT ORDER'}</button></>:<><div className="payment-not-ready"><b>This payment method is not connected yet.</b><p>Choose EasyPaisa or Cash on delivery for now. No payment has been taken and no order has been placed.</p></div><button className="dark-button" onClick={()=>setPaymentDialog(false)}>GO BACK</button></>}<small className="payment-modal-foot">Your order is only confirmed after a valid payment confirmation, or COD confirmation.</small></section></div>}
    {notice&&!drawer&&<div className="toast">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
  </div>;
}
