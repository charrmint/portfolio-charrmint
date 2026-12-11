/* Data-only content; no personal copy belongs in app.js. */
(function (root) {
  const escape = value => String(value??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeURL = value => typeof value==='string'&&value.length>0&&!/[\u0000-\u0020\u007f\\]/.test(value)&&!value.startsWith('//')&&(/^(https?:|mailto:|tel:)/i.test(value)||(!/^[^/]*:/.test(value)&&!value.split('/').includes('..')));
  function inline(text){
    const pattern=/\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g;
    let result='',last=0;
    for(const match of text.matchAll(pattern)){
      result+=escape(text.slice(last,match.index));
      result+=match[1]?(safeURL(match[2])?`<a href="${escape(match[2])}">${escape(match[1])}</a>`:escape(match[1])):match[3]?`<strong>${escape(match[3])}</strong>`:`<code>${escape(match[4])}</code>`;
      last=match.index+match[0].length;
    }
    return result+escape(text.slice(last));
  }
  function markdown(text=''){
    let out='',paragraph=[],list=null;
    const flush=()=>{if(paragraph.length){out+=`<p>${inline(paragraph.join(' '))}</p>`;paragraph=[];}};
    const close=()=>{if(list){out+=`</${list}>`;list=null;}};
    for(const line of String(text).replace(/\r/g,'').split('\n')){
      const heading=line.match(/^(#{1,6})\s+(.+)/),bullet=line.match(/^\s*(?:[-*+] |\d+\. )(.+)/);
      if(!line.trim()){flush();close();continue;}
      if(heading){flush();close();const level=Math.min(heading[1].length+1,6);out+=`<h${level}>${inline(heading[2])}</h${level}>`;}
      else if(bullet){flush();const type=/^\s*\d+\./.test(line)?'ol':'ul';if(list!==type){close();list=type;out+=`<${type}>`;}out+=`<li>${inline(bullet[1])}</li>`;}
      else{close();paragraph.push(line.trim());}
    }
    flush();close();return out;
  }
  const links = items => items?.length?`<div class="content-links">${items.map(l=>safeURL(l.url)?`<a class="secondary" href="${escape(l.url)}">${escape(l.label)} ↗</a>`:'').join('')}</div>`:'';
  function detail(item){return `<h3>${escape(item.title)}</h3>${markdown(item.body)}`;}
  function compactEntry(item,key){
    const preview=item.preview;
    const previewURL=preview&&safeURL(preview.url)?preview.url:null;
    const previewHTML=previewURL&&key==='projects'?`<div class="card-preview">${preview.kind==='live'?`<iframe src="${escape(previewURL)}" title="${escape(item.title)} live preview" loading="lazy" tabindex="-1" aria-hidden="true"></iframe>`:preview.kind==='image'&&safeURL(preview.src)?`<img src="${escape(preview.src)}" alt="${escape(preview.alt||`${item.title} link preview`)}" loading="lazy">`:''}<a href="${escape(previewURL)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escape(item.title)} ${escape(preview.label||'preview')} in a new tab"><span>${escape(preview.label||'Open project')} ↗</span></a></div>`:'';
    const sections=item.sections||[];
    const details=sections.length||item.body?`<details class="card-details"><summary>Read details <span aria-hidden="true">+</span></summary><div class="card-details-body">${item.body?markdown(item.body):''}${sections.map(s=>`<section class="card-detail-section"><h3>${escape(s.title)}</h3>${markdown(s.body)}</section>`).join('')}</div></details>`:'';
    const logo=key==='activities'&&item.logo&&safeURL(item.logo.src)?`<img class="team-logo" src="${escape(item.logo.src)}" alt="${escape(item.logo.alt)}" loading="lazy">`:'';
    const tags=item.tags?.length?`<div class="card-stack" aria-label="${key==='activities'?'Tools used':'Technology and skills'}">${item.tags.map(t=>`<span>${escape(t)}</span>`).join('')}</div>`:'';
    return `<article class="compact-card${key==='projects'?' project-card':''}" data-entry-id="${escape(item.id)}">${previewHTML}<div class="card-copy">${logo}<div class="card-text"><div class="card-title-row"><h2>${escape(item.title)}</h2>${item.period?`<span class="card-period">${escape(item.period)}</span>`:''}</div>${item.subtitle?`<p class="card-subtitle">${escape(item.subtitle)}</p>`:''}${item.summary?`<p class="card-summary">${escape(item.summary)}</p>`:''}${tags}</div></div>${item.links?.length?`<div class="card-links">${links(item.links)}</div>`:''}${details}</article>`;
  }
  function entry(item,atlas=false){
    const project=item.id?.startsWith('projects-');
    const image=item.image&&safeURL(item.image.src)?`<div class="prototype"><img src="${escape(item.image.src)}" alt="${escape(item.image.alt)}" loading="lazy"></div>`:'';
    const meta=item.period?`<span class="content-meta">${escape(item.period)}</span>`:'';
    const overview=`<div class="project-summary">${project?`<div class="project-heading"><h2>${escape(item.title)}</h2>${links(item.links)}</div>`:`<h2>${escape(item.title)}</h2>`}${item.subtitle?`<p class="content-subtitle">${escape(item.subtitle)}</p>`:''}${meta}${item.summary?`<p>${escape(item.summary)}</p>`:''}${item.tags?.length?`<div class="tags">${item.tags.map(t=>`<span>${escape(t)}</span>`).join('')}</div>`:''}</div>`;
    const sections=item.sections||[];
    const details=!sections.length?'':atlas?`<div class="atlas-details">${sections.map(s=>`<section>${detail(s)}</section>`).join('')}</div>`:`<div class="inspect-choices" aria-label="Details for ${escape(item.title)}">${sections.map((s,i)=>`<button data-detail-index="${i}" aria-controls="detail-${escape(item.id)}" aria-pressed="${i===0}">${escape(s.title)}</button>`).join('')}</div><div class="inspect-answer" id="detail-${escape(item.id)}" role="region" aria-label="Selected detail for ${escape(item.title)}" aria-live="polite">${detail(sections[0])}</div>`;
    return `<section class="content-entry" data-entry-id="${escape(item.id)}">${item.placeholder?'<span class="sample-note">Sample content · Replace this entry with your own details.</span>':''}${image?`<div class="project-inspection">${image}${overview}</div>`:overview}${item.body?`<div class="content-body">${markdown(item.body)}</div>`:''}${details}${project?'':links(item.links)}</section>`;
  }
  function section(key,atlas=false){
    const entries=root.MINTVALE_CONTENT.collections[key]||[];
    if(!entries.length)return '<p class="empty-content">Nothing to share here just yet.</p>';
    if(['projects','experience','activities'].includes(key))return `<div class="card-grid card-grid-${key}">${entries.map(item=>compactEntry(item,key)).join('')}</div>`;
    return entries.map(item=>entry(item,atlas)).join('');
  }
  function bind(container,key){
    const entries=new Map((root.MINTVALE_CONTENT.collections[key]||[]).map(item=>[item.id,item]));
    container.querySelectorAll('[data-entry-id]').forEach(el=>{
      const item=entries.get(el.dataset.entryId);
      el.querySelectorAll('[data-detail-index]').forEach(button=>button.onclick=()=>{
        el.querySelectorAll('[data-detail-index]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        el.querySelector('.inspect-answer').innerHTML=detail(item.sections[Number(button.dataset.detailIndex)]);
      });
    });
  }
  function resume(){const r=root.MINTVALE_CONTENT.resume;return `${r.pdf?links([{label:'Download résumé (PDF)',url:r.pdf}]):''}<div class="resume-body">${markdown(r.body)}</div>`;}
  const api={escape,safeURL,markdown,entry,section,bind,resume};
  root.ContentRenderer=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
