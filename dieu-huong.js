(() => {
  const nav = document.querySelector('.lag-nav');
  if (nav) {
    const toggle = nav.querySelector('.lag-toggle');
    const close = () => {nav.classList.remove('lag-open');toggle.setAttribute('aria-expanded','false');};
    nav.classList.add('lag-enhanced'); toggle.hidden = false;
    toggle.addEventListener('click', () => {const open=toggle.getAttribute('aria-expanded')!=='true';nav.classList.toggle('lag-open',open);toggle.setAttribute('aria-expanded',String(open));});
    nav.addEventListener('keydown', e => {if(e.key==='Escape'){close();toggle.focus();}});
    nav.querySelectorAll('#lag-menu a').forEach(a=>a.addEventListener('click',close));
  }
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
  document.querySelectorAll('[data-paginate]').forEach(list => {
    const catalogue=list.dataset.paginate==='catalogue';
    const items=[...list.children];let page=1;
    const pager=document.createElement('div');pager.className='lag-pages';list.after(pager);
    const input=catalogue?document.querySelector('.lag-search input'):null;
    const filters=catalogue?[...document.querySelectorAll('[data-filter]')]:[];
    const query=new URLSearchParams(location.search);
    page=Math.max(1,parseInt(query.get(catalogue?'page':'latest')||'1',10)||1);
    function render(update=false) {
      const group=catalogue?decodeURIComponent(location.hash.slice(1)):'';
      const valid=filters.some(a=>a.dataset.filter===group)?group:'';
      const matches=items.filter(item=>(!valid||item.dataset.group===valid)&&(!input||fold(item.textContent).includes(fold(input.value))));
      const count=Math.ceil(matches.length/8);page=Math.min(page,Math.max(1,count));
      const visible=new Set(matches.slice((page-1)*8,page*8));items.forEach(item=>item.hidden=!visible.has(item));
      filters.forEach(a=>{if(a.dataset.filter===valid)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
      const result=document.querySelector('.lag-results');if(catalogue&&result)result.textContent=`${matches.length} bài · Trang ${page}/${Math.max(1,count)}`;
      pager.replaceChildren();
      if(!catalogue){const status=document.createElement('span');status.className='lag-page-status';status.setAttribute('aria-live','polite');status.textContent=`Trang ${page}/${Math.max(1,count)}`;pager.append(status);}
      function button(label,target,disabled,current=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;if(current)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{page=target;render(true);list.scrollIntoView({block:'start'});});pager.append(b);}
      if(count>1){button('Trang trước',page-1,page===1);for(let i=1;i<=count;i++)button(String(i),i,false,i===page);button('Trang sau',page+1,page===count);}
      if(update){const url=new URL(location.href);url.searchParams.set(catalogue?'page':'latest',String(page));history.replaceState(null,'',url);}
    }
    input?.addEventListener('input',()=>{page=1;render(true);});
    window.addEventListener('hashchange',()=>{page=1;render(true);});
    render();
  });
})();
