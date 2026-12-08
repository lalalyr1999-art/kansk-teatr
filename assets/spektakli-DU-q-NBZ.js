import{i as l,$ as i,a as r}from"./chrome-CGEGPz1G.js";/* empty css              */import{s as c,a as $}from"./shows-WXn0K0-u.js";import{E as _,p as h,s as m,M as k}from"./buy-Bu6P8-VV.js";l();const n=i("[data-rep]"),g={Детям:"Детям и семьям",Взрослым:"Вечерний репертуар",Мероприятия:"Мероприятия",Читакли:"Читакли"},f=(a,t)=>{const e=_.filter(d=>d.title===a.title)[0],p=[a.author,a.genre,a.dur||(e==null?void 0:e.dur),a.age].filter(Boolean).join(" · "),o=a.img?`<img src="${h(a.img)}" srcset="${m(a.img)}" sizes="(max-width:600px) 112px, 220px" alt="Сцена из спектакля «${a.title}»" loading="${t<4?"eager":"lazy"}">`:`<div class="rp__empty"><span>Канский<br>драматический театр</span><b>${a.title}</b></div>`;return`<a class="rp" href="${$(a)}" data-kind="${a.kind}" aria-label="Подробнее о спектакле «${a.title}»">
    <div class="rp__ph">${o}${e?`<span class="rp__next">${new Date(e.date).getDate()} ${k[new Date(e.date).getMonth()]}</span>`:""}</div>
    <div class="rp__tx">
      <p class="rp__k">${g[a.kind]||a.kind} · ${a.hall}</p>
      <h2 class="rp__t">${a.title}</h2>
      <p class="rp__m">${p}</p>
      ${a.pk?'<p class="rp__pk">Пушкинская карта</p>':""}
    </div><span class="rp__go" aria-hidden="true">Подробнее →</span></a>`};n.innerHTML=c.map(f).join("");i("[data-kind]").addEventListener("click",a=>{const t=a.target.closest("[data-k]");t&&(r("[data-k]").forEach(s=>s.classList.toggle("on",s===t)),r(".rp",n).forEach(s=>{s.hidden=t.dataset.k!=="all"&&s.dataset.kind!==t.dataset.k}))});
