const products = [
 {id:1,name:"Red Apple",category:"fruit",price:120,unit:"kg",tag:"Bestseller",desc:"Crisp, sweet & juicy",image:"https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=700&q=80"},
 {id:2,name:"Sweet Orange",category:"fruit",price:90,unit:"kg",tag:"Vitamin C",desc:"Bright, juicy goodness",image:"https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=700&q=80"},
 {id:3,name:"Fresh Grapes",category:"fruit",price:100,unit:"kg",tag:"Fresh pick",desc:"Little bites of sweetness",image:"https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=700&q=80"},
 {id:4,name:"Ripe Mango",category:"fruit",price:150,unit:"kg",tag:"Seasonal",desc:"Golden, fragrant & delicious",image:"https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=700&q=80"},
 {id:5,name:"Strawberry",category:"fruit",price:200,unit:"box",tag:"Customer love",desc:"Sweet little red favourites",image:"https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=700&q=80"},
 {id:6,name:"Kiwi",category:"fruit",price:180,unit:"kg",tag:"Good for you",desc:"Tangy with a tropical twist",image:"https://images.unsplash.com/photo-1585059895524-72359e06133a?auto=format&fit=crop&w=700&q=80"},
 {id:7,name:"Orange Juice",category:"juice",price:80,unit:"glass",tag:"Freshly made",desc:"A sunny start to your day",image:"https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=700&q=80"},
 {id:8,name:"Mango Juice",category:"juice",price:100,unit:"glass",tag:"Fan favourite",desc:"Smooth, rich & tropical",image:"https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=700&q=80"},
 {id:9,name:"Watermelon Juice",category:"juice",price:70,unit:"glass",tag:"Refreshing",desc:"Cool, light & hydrating",image:"https://images.unsplash.com/photo-1525385133512-2f3bdd039054?auto=format&fit=crop&w=700&q=80"},
 {id:10,name:"Pomegranate Juice",category:"juice",price:110,unit:"glass",tag:"Antioxidant rich",desc:"Deep colour, fresh flavour",image:"https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=700&q=80"},
 {id:11,name:"Pineapple Juice",category:"juice",price:90,unit:"glass",tag:"Tropical",desc:"A little sunshine in a glass",image:"https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&w=700&q=80"},
 {id:12,name:"Strawberry Juice",category:"juice",price:120,unit:"glass",tag:"Sweet treat",desc:"Berry fresh and lovely",image:"https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=700&q=80"}
];
const $ = s => document.querySelector(s);
const money = n => "₹" + Math.round(n).toLocaleString("en-IN");
let cart = JSON.parse(localStorage.getItem("mlCart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("mlWishlist") || "[]");
let activeFilter = "all", couponApplied = false, toastTimer;
const grid = $("#productGrid");

function renderProducts(){
 const query = $("#productSearch").value.trim().toLowerCase();
 let list = products.filter(p => (activeFilter === "all" || p.category === activeFilter) && (p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query)));
 const sort = $("#sortSelect").value;
 if(sort==="low") list.sort((a,b)=>a.price-b.price);
 if(sort==="high") list.sort((a,b)=>b.price-a.price);
 if(sort==="name") list.sort((a,b)=>a.name.localeCompare(b.name));
 grid.innerHTML = list.map(p=>`<article class="product-card">
  <div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-badge">${p.tag}</span>
  <button class="wish-btn ${wishlist.includes(p.id)?"selected":""}" data-wish="${p.id}" aria-label="Add ${p.name} to wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button></div>
  <div class="product-info"><div class="product-meta"><span>${p.category==="fruit"?"Fresh fruit":"Fresh juice"}</span><span>✦ 4.9</span></div><h3>${p.name}</h3><p class="product-desc">${p.desc}</p>
  <div class="product-bottom"><span class="price">${money(p.price)} <small>/ ${p.unit}</small></span><button class="add-btn" data-add="${p.id}">+ Add</button></div></div></article>`).join("");
 $("#emptyState").hidden = list.length !== 0;
}
function saveCart(){localStorage.setItem("mlCart",JSON.stringify(cart));renderCart();}
function addToCart(id){const found=cart.find(i=>i.id===id);found?found.qty++:cart.push({id,qty:1});saveCart();showToast(products.find(p=>p.id===id).name+" added to your bag");}
function changeQty(id,delta){const item=cart.find(i=>i.id===id);if(!item)return;item.qty+=delta;if(item.qty<=0)cart=cart.filter(i=>i.id!==id);saveCart();}
function renderCart(){
 const count=cart.reduce((s,i)=>s+i.qty,0);$("#cartCount").textContent=count;$("#drawerCount").textContent=`(${count})`;
 if(!cart.length){$("#cartItems").innerHTML=`<div class="cart-empty"><span>🛍</span><h4>Your bag is feeling light.</h4><p>Add a little freshness to it.</p><button class="btn btn-dark" id="continueShopping">Explore products</button></div>`;$("#cartSummary").hidden=true;couponApplied=false;return;}
 $("#cartSummary").hidden=false;
 $("#cartItems").innerHTML=cart.map(i=>{const p=products.find(x=>x.id===i.id);return `<div class="cart-line"><img src="${p.image}" alt="${p.name}"><div><h4>${p.name}</h4><small>${money(p.price)} / ${p.unit}</small><div class="qty-control"><button data-qty="${p.id}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-qty="${p.id}" data-delta="1" aria-label="Increase quantity">+</button><button class="remove-item" data-remove="${p.id}">Remove</button></div></div><div class="line-price">${money(p.price*i.qty)}</div></div>`}).join("");
 updateTotals();
}
function subtotal(){return cart.reduce((s,i)=>s+products.find(p=>p.id===i.id).price*i.qty,0)}
function updateTotals(){const sub=subtotal(),discount=couponApplied?sub*.2:0;$("#subtotal").textContent=money(sub);$("#discount").textContent="−"+money(discount);$("#total").textContent=money(sub-discount);$("#checkoutTotal").textContent=money(sub-discount);}
function showToast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400);}
function openCart(){$("#cartDrawer").classList.add("open");$("#overlay").classList.add("show");$("#cartDrawer").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";}
function closePanels(){$("#cartDrawer").classList.remove("open");$("#overlay").classList.remove("show");$("#checkoutModal").classList.remove("show");$("#cartDrawer").setAttribute("aria-hidden","true");document.body.style.overflow="";}
function toggleWishlist(id){wishlist.includes(id)?wishlist=wishlist.filter(x=>x!==id):wishlist.push(id);localStorage.setItem("mlWishlist",JSON.stringify(wishlist));renderProducts();showToast(wishlist.includes(id)?"Added to wishlist":"Removed from wishlist");}
function openCheckout(){if(!cart.length){showToast("Your bag is empty");return;}$("#checkoutTotal").textContent=$("#total").textContent;$("#checkoutModal").classList.add("show");}
function filterToJuices(){activeFilter="juice";document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="juice"));renderProducts();}

grid.addEventListener("click",e=>{const add=e.target.closest("[data-add]"),wish=e.target.closest("[data-wish]");if(add)addToCart(Number(add.dataset.add));if(wish)toggleWishlist(Number(wish.dataset.wish));});
$("#cartItems").addEventListener("click",e=>{const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");if(q)changeQty(Number(q.dataset.qty),Number(q.dataset.delta));if(r)changeQty(Number(r.dataset.remove),-999);if(e.target.id==="continueShopping"){closePanels();$("#shop").scrollIntoView({behavior:"smooth"});}});
$("#filterTabs").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts();});
$("#productSearch").addEventListener("input",renderProducts);$("#sortSelect").addEventListener("change",renderProducts);
$("#cartOpen").addEventListener("click",openCart);$("#cartClose").addEventListener("click",closePanels);$("#overlay").addEventListener("click",closePanels);$("#checkoutClose").addEventListener("click",closePanels);
$("#checkoutBtn").addEventListener("click",openCheckout);
$("#applyCoupon").addEventListener("click",()=>{const code=$("#couponInput").value.trim().toUpperCase();if(code==="FRESH20"){couponApplied=true;$("#couponFeedback").textContent="Lovely! 20% discount applied.";updateTotals();}else{$("#couponFeedback").textContent="That code isn't valid. Try FRESH20.";couponApplied=false;updateTotals();}});
$("#copyCoupon").addEventListener("click",async()=>{try{await navigator.clipboard.writeText("FRESH20");showToast("Coupon FRESH20 copied!");}catch{showToast("Use coupon code FRESH20 at checkout");}});
$("#checkoutForm").addEventListener("submit",e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const lines=cart.map(i=>{const p=products.find(x=>x.id===i.id);return `${p.name} x ${i.qty} — ${money(p.price*i.qty)}`}).join("\\n");const total=$("#total").textContent;const order=`Thank you, ${data.name}! Your demo order request is ready.\\n\\n${lines}\\n\\nTotal: ${total}\\nDelivery: ${data.address}\\nPhone: ${data.phone}\\nPayment: ${data.payment}`;closePanels();showToast("Order request created successfully!");alert(order+"\\n\\nDemo only: connect a backend to receive real orders.");cart=[];couponApplied=false;saveCart();e.target.reset();});
$("#menuToggle").addEventListener("click",()=>{const open=$("#mainNav").classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open));$("#menuToggle").textContent=open?"×":"☰";});
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>{$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false");$("#menuToggle").textContent="☰";}));
$("#wishlistJump").addEventListener("click",()=>{activeFilter="all";$("#productSearch").value="";renderProducts();const first=products.find(p=>wishlist.includes(p.id));if(first){$("#productSearch").value=first.name;renderProducts();}else showToast("Tap the ♡ on a product to save it");$("#shop").scrollIntoView({behavior:"smooth"});});
$("#searchToggle").addEventListener("click",()=>{$("#shop").scrollIntoView({behavior:"smooth"});setTimeout(()=>$("#productSearch").focus(),450);});
document.querySelector("[data-juice-filter]").addEventListener("click",filterToJuices);
$("#viewAll").addEventListener("click",()=>{activeFilter="all";$("#productSearch").value="";document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));renderProducts();});
const reviews=[["“The fruits are always fresh and the juices taste amazing. Ordering is so easy!”","Ananya R.","Puducherry"],["“Beautiful quality and friendly service. The mango juice is my favourite!”","Karthik S.","Lawspet"],["“A lovely local shop. Fresh products and a smooth shopping experience.”","Meera P.","Puducherry"]];
let reviewIndex=0;function showReview(){const r=reviews[reviewIndex];$("#reviewQuote").textContent=r[0];$("#reviewName").textContent=r[1];$("#reviewLocation").textContent=r[2];$("#reviewAvatar").textContent=r[1][0];$("#reviewDots").textContent=reviews.map((_,i)=>i===reviewIndex?"●":"○").join(" ");}
$("#nextReview").addEventListener("click",()=>{reviewIndex=(reviewIndex+1)%reviews.length;showReview();});$("#prevReview").addEventListener("click",()=>{reviewIndex=(reviewIndex+reviews.length-1)%reviews.length;showReview();});
$("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();$("#newsletterMessage").textContent="Thanks for joining our fresh community!";e.target.reset();});
window.addEventListener("scroll",()=>$("#backTop").classList.toggle("visible",window.scrollY>450));$("#backTop").addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closePanels();});
$("#year").textContent=new Date().getFullYear();
renderProducts();renderCart();showReview();
