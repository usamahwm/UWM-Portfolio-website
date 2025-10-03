// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', (e)=>{
    const href = a.getAttribute('href');
    if(href.length > 1){
      e.preventDefault();
      document.querySelector(href).scrollIntoView({behavior:'smooth', block:'start'});
    }
  });
});

// IntersectionObserver reveal
const io = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('reveal-visible');
      io.unobserve(entry.target);
    }
  });
},{ threshold: 0.15 });
document.querySelectorAll('.card, section h2, .project, .skill').forEach(el=> io.observe(el));

// Starfield background canvas
(function(){
  const el = document.getElementById('starfield');
  const cvs = document.createElement('canvas');
  el.appendChild(cvs);
  const ctx = cvs.getContext('2d');
  let w=0,h=0, DPR = Math.max(1, window.devicePixelRatio || 1);
  const stars = [];
  const COUNT = 120;
  function resize(){
    w = cvs.width = Math.floor(el.clientWidth * DPR);
    h = cvs.height = Math.floor(el.clientHeight * DPR);
    ctx.setTransform(DPR,0,0,DPR,0,0);
  }
  function init(){
    for(let i=0;i<COUNT;i++) stars.push({ x: Math.random()*w/DPR, y: Math.random()*h/DPR, r: Math.random()*1.4, vx: (Math.random()-0.5)*0.2, vy: (Math.random()-0.5)*0.2 });
  }
  function tick(){
    ctx.clearRect(0,0,w,h);
    for(let s of stars){
      s.x += s.vx; s.y += s.vy;
      if(s.x<0) s.x=w/DPR; if(s.x>w/DPR) s.x=0; if(s.y<0) s.y=h/DPR; if(s.y>h/DPR) s.y=0;
      ctx.fillStyle = 'rgba(0,234,255,0.09)'; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener('resize', ()=>{ resize(); stars.length=0; init(); }, {passive:true});
  resize(); init(); tick();
})();

// Hero faux-3D canvas: layered shapes reacting to pointer for a futuristic feel
(function(){
  const wrap = document.getElementById('hero-3d');
  if(!wrap) return;
  const canvas = document.createElement('canvas');
  canvas.style.position='absolute'; canvas.style.inset=0; canvas.style.width='100%'; canvas.style.height='100%'; canvas.style.pointerEvents='none';
  wrap.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let w=0,h=0, DPR = Math.max(1, window.devicePixelRatio || 1);
  function resize(){ w = canvas.width = Math.floor(wrap.clientWidth*DPR); h = canvas.height = Math.floor(wrap.clientHeight*DPR); ctx.setTransform(DPR,0,0,DPR,0,0); }
  function draw(xr=0, yr=0){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // layered orbs
    const cx = wrap.clientWidth/2, cy = wrap.clientHeight/2;
    for(let i=0;i<4;i++){
      const r = 60 + i*30;
      const ox = xr*(i*6); const oy = yr*(i*3);
      const g = ctx.createRadialGradient(cx+ox, cy+oy, r*0.2, cx+ox, cy+oy, r*1.6);
      g.addColorStop(0, `rgba(0,234,255,${0.18 - i*0.03})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx+ox, cy+oy, r, 0, Math.PI*2); ctx.fill();
    }
    // central shape
    ctx.strokeStyle = 'rgba(0,234,255,0.9)'; ctx.lineWidth=2; ctx.beginPath();
    ctx.ellipse(cx + xr*12, cy + yr*8, 70, 100, Math.PI/6, 0, Math.PI*2); ctx.stroke();
  }
  let px=0, py=0;
  function onPointer(e){ const rect = wrap.getBoundingClientRect(); px = (e.clientX - rect.left - rect.width/2)/rect.width; py = (e.clientY - rect.top - rect.height/2)/rect.height; }
  window.addEventListener('pointermove', onPointer, {passive:true});
  window.addEventListener('resize', resize, {passive:true});
  resize();
  (function loop(){ draw(px,py); requestAnimationFrame(loop); })();
})();

// Load more button for portfolio
(function(){
  const btn = document.getElementById('load-more-btn');
  const extra = document.getElementById('extra-projects');
  if(!btn || !extra) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // prepare extra projects for the reveal animation
  extra.classList.add('reveal-row');

  btn.addEventListener('click', ()=>{
    const expanded = extra.classList.toggle('visible');
    // apply block when visible to ensure grid layout
    if(expanded){
      extra.style.display = 'block';
      btn.textContent = 'Show less';
      if(!prefersReduced){
        // let CSS animate; nothing else needed
      }
      // focus the first project for accessibility
      const first = extra.querySelector('.project'); if(first) first.querySelector('a')?.focus();
    } else {
      // hide after transition (if not reduced motion)
      if(prefersReduced){ extra.style.display = 'none'; }
      else { setTimeout(()=>{ extra.style.display = 'none'; }, 420); }
      btn.textContent = 'Load more';
      // return focus to the button
      btn.focus();
    }
  });
})();

// Portfolio carousel (transform-based)
(function(){
  const track = document.getElementById('carousel-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const live = document.getElementById('carousel-live');
  if(!track || !prevBtn || !nextBtn) return;

  const slides = Array.from(track.querySelectorAll('.carousel-slide'));
  let index = 0; // left-most visible slide index

  function slidesPerView(){
    const w = window.innerWidth;
    if(w >= 1024) return 3;
    if(w >= 640) return 2;
    return 1;
  }

  function slideWidth(){
    return slides[0].getBoundingClientRect().width + 16; // width + gap
  }

  function update(){
    const spv = slidesPerView();
    index = Math.max(0, Math.min(index, slides.length - spv));
    const w = slideWidth();
    const offset = -(w * index);
    track.style.transform = `translateX(${offset}px)`;
    if(live) live.textContent = `Showing ${index + 1} to ${Math.min(index + spv, slides.length)} of ${slides.length} projects`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index >= slides.length - spv;
  }

  prevBtn.addEventListener('click', ()=>{ index -= slidesPerView(); update(); prevBtn.focus(); });
  nextBtn.addEventListener('click', ()=>{ index += slidesPerView(); update(); nextBtn.focus(); });

  // Keyboard
  prevBtn.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); prevBtn.click(); } });
  nextBtn.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextBtn.click(); } });
  window.addEventListener('keydown', (e)=>{ if(e.key === 'ArrowLeft') prevBtn.click(); if(e.key === 'ArrowRight') nextBtn.click(); });

  // Touch swipe support (simple)
  (function(){
    let startX=0, tracking=false, threshold=30;
    track.addEventListener('touchstart', (e)=>{ if(e.touches.length===1){ tracking=true; startX=e.touches[0].clientX; } }, {passive:true});
    track.addEventListener('touchmove', (e)=>{ if(!tracking) return; const dx = e.touches[0].clientX - startX; if(Math.abs(dx) > threshold){ tracking=false; if(dx>0) prevBtn.click(); else nextBtn.click(); } }, {passive:true});
    track.addEventListener('touchend', ()=>{ tracking=false; });
  })();

  // Resize: recompute layout and clamp index
  let resizeTimer;
  window.addEventListener('resize', ()=>{ clearTimeout(resizeTimer); resizeTimer = setTimeout(()=>{ update(); }, 120); });

  // Initial
  window.addEventListener('load', ()=>{ setTimeout(update, 60); });
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) track.style.transition = 'none';

})();

// Staggered reveal for sections/cards
(function(){
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver((entries)=>{
    entries.forEach((entry)=>{
      if(entry.isIntersecting){
        const els = entry.target.querySelectorAll('.card, .project, .reveal-heading');
        els.forEach((el, i)=>{
          if(prefersReduced) { el.classList.add('visible'); return; }
          setTimeout(()=> el.classList.add('visible'), i * 90);
        });
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('section').forEach(s=> io.observe(s));
})();

// Hero canvas subtle hover parallax
(function(){
  const wrap = document.getElementById('hero-3d');
  if(!wrap) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(prefersReduced) return;
  wrap.addEventListener('mousemove', (e)=>{
    const rect = wrap.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    wrap.style.transform = `translate3d(${rx * 6}px, ${ry * 6}px, 0)`;
  });
  wrap.addEventListener('mouseleave', ()=>{ wrap.style.transform = 'translate3d(0,0,0)'; });
})();
