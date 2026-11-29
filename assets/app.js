(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const year = $('[data-year]'); if (year) year.textContent = new Date().getFullYear();

  const search = $('#tool-search');
  if (search) {
    const cards = [...document.querySelectorAll('.tool-card')];
    const empty = $('#empty-state'), status = $('#search-status');
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase(); let shown = 0;
      cards.forEach(card => {
        const match = (card.innerText + ' ' + (card.dataset.search || '')).toLowerCase().includes(q);
        card.hidden = !match; if (match) shown++;
      });
      empty.hidden = shown !== 0;
      status.textContent = q ? `${shown} tool${shown === 1 ? '' : 's'} found.` : 'Choose a tool below to get started.';
    });
  }

  const page = document.body.dataset.tool;
  if (!page) return;
  const panel = $('#tool-app');
  const result = (html) => { const box = $('#result'); if (box) box.innerHTML = html; };
  const safe = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const textArea = (label='Enter your text') => `<label for="main-text">${label}</label><textarea id="main-text" placeholder="Type or paste your text here..."></textarea>`;
  const button = (label='Calculate') => `<div class="actions"><button class="btn" id="run-tool" type="button">${label}</button><button class="btn secondary" id="clear-tool" type="button">Clear</button></div>`;
  const numField = (id,label,placeholder='0') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="number" step="any" placeholder="${placeholder}"></div>`;
  const dateField = (id,label) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="date"></div>`;
  const bindClear = () => { const c=$('#clear-tool'); if(c)c.addEventListener('click',()=>{panel.querySelectorAll('input,textarea').forEach(x=>x.value='');result('Your result will appear here.');}); };

  if (page === 'word-counter' || page === 'character-counter') {
    panel.innerHTML = textArea(page==='word-counter'?'Enter text to count words and sentences':'Enter text to count characters') + button('Count');
    $('#run-tool').addEventListener('click', () => {
      const t=$('#main-text').value;
      const words=(t.trim().match(/\S+/g)||[]).length;
      const chars=t.length, noSpaces=t.replace(/\s/g,'').length;
      const sentences=(t.match(/[.!?]+(?=\s|$)/g)||[]).length + (t.trim() && !/[.!?]$/.test(t.trim()) ? 1 : 0);
      if(page==='word-counter') result(`<div class="stats"><div class="stat"><strong>${words}</strong><span>Words</span></div><div class="stat"><strong>${chars}</strong><span>Characters</span></div><div class="stat"><strong>${sentences}</strong><span>Sentences (approx.)</span></div></div>`);
      else result(`<div class="stats"><div class="stat"><strong>${chars}</strong><span>With spaces</span></div><div class="stat"><strong>${noSpaces}</strong><span>Without spaces</span></div></div>`);
    });
  } else if (page === 'age-calculator') {
    panel.innerHTML = `<div class="field"><label for="birth-date">Date of birth</label><input id="birth-date" type="date"></div>${button('Calculate age')}`;
    $('#birth-date').max=new Date().toISOString().slice(0,10);
    $('#run-tool').addEventListener('click',()=>{
      const val=$('#birth-date').value;if(!val){result('Please choose your date of birth.');return;}
      const b=new Date(val+'T00:00:00'), now=new Date(); if(b>now){result('Date of birth cannot be in the future.');return;}
      let y=now.getFullYear()-b.getFullYear(),m=now.getMonth()-b.getMonth(),d=now.getDate()-b.getDate();
      if(d<0){m--;d+=new Date(now.getFullYear(),now.getMonth(),0).getDate();} if(m<0){y--;m+=12;}
      result(`<div class="result-value">${y} years, ${m} months, ${d} days</div>`);
    });
  } else if (page === 'percentage-calculator') {
    panel.innerHTML=`<div class="field-row">${numField('part','What is the percentage?','15')}${numField('whole','Of what number?','200')}</div><p class="notice">This calculates the percentage value of a number.</p>${button('Calculate percentage')}`;
    $('#run-tool').addEventListener('click',()=>{const p=Number($('#part').value),w=Number($('#whole').value);if($('#part').value===''||$('#whole').value===''||!Number.isFinite(p)||!Number.isFinite(w)){result('Enter valid numbers in both fields.');return;}result(`<div class="result-value">${(p/100*w).toLocaleString(undefined,{maximumFractionDigits:8})}</div><span class="notice">${p}% of ${w} is the result above.</span>`);});
  } else if (page === 'date-calculator') {
    panel.innerHTML=`<div class="field-row">${dateField('date-a','Start date')}${dateField('date-b','End date')}</div><p class="notice">The result is the absolute number of calendar days between the dates.</p>${button('Calculate days')}`;
    $('#run-tool').addEventListener('click',()=>{const a=$('#date-a').value,b=$('#date-b').value;if(!a||!b){result('Choose both dates.');return;}const days=Math.abs(Date.parse(a+'T00:00:00')-Date.parse(b+'T00:00:00'))/86400000;result(`<div class="result-value">${days.toLocaleString()} days</div>`);});
  } else if (page === 'case-converter') {
    panel.innerHTML=textArea('Enter text to convert')+`<div class="field"><label for="case-type">Conversion</label><select id="case-type"><option value="upper">UPPERCASE</option><option value="lower">lowercase</option><option value="title">Title Case</option><option value="sentence">Sentence case</option></select></div><div class="actions"><button class="btn" id="run-tool">Convert text</button><button class="btn secondary" id="copy-result">Copy result</button><button class="btn secondary" id="clear-tool">Clear</button></div>`;
    $('#run-tool').addEventListener('click',()=>{let t=$('#main-text').value,mode=$('#case-type').value;if(mode==='upper')t=t.toUpperCase();if(mode==='lower')t=t.toLowerCase();if(mode==='title')t=t.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());if(mode==='sentence')t=t.toLowerCase().replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g,c=>c.toUpperCase());result(`<label for="converted">Converted text</label><textarea id="converted">${safe(t)}</textarea>`);});
    $('#copy-result').addEventListener('click',async()=>{const v=$('#converted');if(!v){result('Convert some text first.');return;}try{await navigator.clipboard.writeText(v.value);result('Copied to clipboard.');}catch(e){v.select();result('Select the converted text and copy it.');}});
  } else if (page === 'random-number-generator') {
    panel.innerHTML=`<div class="field-row">${numField('min','Minimum number','1')}${numField('max','Maximum number','100')}</div>${button('Generate number')}`;
    $('#run-tool').addEventListener('click',()=>{const a=$('#min').value,b=$('#max').value;if(a===''||b===''||!Number.isSafeInteger(Number(a))||!Number.isSafeInteger(Number(b))){result('Enter whole numbers within the safe integer range.');return;}const min=Number(a),max=Number(b);if(max<min){result('Maximum must be greater than or equal to minimum.');return;}const n=Math.floor(Math.random()*(max-min+1))+min;result(`<div class="result-value">${n}</div>`);});
  } else if (page === 'text-reverser') {
    panel.innerHTML=textArea('Enter text to reverse')+button('Reverse text');
    $('#run-tool').addEventListener('click',()=>{const t=Array.from($('#main-text').value).reverse().join('');result(`<label for="reversed">Reversed text</label><textarea id="reversed">${safe(t)}</textarea>`);});
  }
  bindClear();
})();
