
async function submitEksaForm(event){
  event.preventDefault();
  const form=event.currentTarget;
  if(!form.reportValidity())return;
  const status=form.querySelector('.form-status');
  const button=form.querySelector('button[type="submit"]');
  const values=Object.fromEntries(new FormData(form).entries());
  if(values.website)return;
  if(Date.now()-Number(form.dataset.startedAt||0)<3500){const notice=form.querySelector('.form-status');notice.textContent='Please review your details and try again.';return;}
  const throttleKey='eksa-last-'+form.dataset.kind;
  if(Date.now()-Number(sessionStorage.getItem(throttleKey)||0)<60000){form.querySelector('.form-status').textContent='Please wait one minute before sending another inquiry.';return;}
  const kind=form.dataset.kind;
  const payload={
    website:values.website||'', elapsedMs:Date.now()-Number(form.dataset.startedAt||0),
    formType:kind==='contact'?(values.topic==='Pharmacy partnership'?'pharmacy':values.topic==='Driver opportunity'?'driver':'business'):kind,
    name:values.contactName||values.fullName||'',
    email:values.email||'',phone:values.phone||'',
    company:values.company||values.pharmacy||'',
    city:values.city||values.pickup||'',
    vehicle:values.vehicle||'',availability:values.availability||values.window||'',
    message:[values.details,values.businessType&&'Business type: '+values.businessType,values.volume&&'Estimated volume: '+values.volume,values.pickup&&'Pickup location: '+values.pickup,values.serviceAreas&&'Delivery areas: '+values.serviceAreas,values.frequency&&'Delivery frequency: '+values.frequency,values.window&&'Pickup window: '+values.window,values.experience&&'Driver experience: '+values.experience,values.licenseConfirmed&&'Valid licence confirmed: '+values.licenseConfirmed,values.topic&&'Inquiry topic: '+values.topic].filter(Boolean).join('\n')
  };
  if(!payload.name.trim()||!payload.email.trim()){
    status.textContent='Please enter your name and email address.';return;
  }
  button.disabled=true;button.textContent='Sending…';status.textContent='Sending your inquiry…';
  try{
    // Apps Script redirects and does not expose a readable cross-origin response.
    // An opaque fetch means the browser cannot verify that Sheets saved the record.
    await fetch(EKSA_FORM_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
    status.textContent='Your request was sent. If you do not hear back, please email info@eksalogistic.ca.';
    sessionStorage.setItem(throttleKey,String(Date.now()));
    form.reset();
    form.dataset.startedAt=String(Date.now());
  }catch(err){
    status.textContent='We could not send your inquiry. Please email info@eksalogistic.ca directly.';
  }finally{button.disabled=false;button.innerHTML=(form.closest('.compact-form')?'Send Message ':'Submit inquiry ')+EKSA_ARROW;}
}
const EKSA_FORM_ENDPOINT='https://script.google.com/macros/s/AKfycbyI9N4MNd86PZOt_h9TdgNG0-9OalRG0U3VA3hvS6kUMc9Sv2mMcfjz-KuoUxG1h28/exec';
const EKSA_ARROW=`<svg class="eksa-arrow" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
const IMG={food:'/eksa-home-hero.webp',logistics:'same-day-delivery.jpg',warehouse:'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1100&auto=format&fit=crop&q=80',pharmacy:'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1100&auto=format&fit=crop&q=80',driver:'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=1100&auto=format&fit=crop&q=80',parcels:'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1100&auto=format&fit=crop&q=80',city:'https://images.unsplash.com/photo-1517090504586-fde19ea6066f?w=1100&auto=format&fit=crop&q=80'};
const link=(path,label,cls='btn')=>`<a class="${cls}" href="#${path}">${label} <span aria-hidden="true"><svg class="eksa-arrow" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span></a>`;
const heading=(tag,title,sub='')=>`<div class="section-head"><div><span class="eyebrow">${tag}</span><h2>${title}</h2>${sub?`<p class="section-intro">${sub}</p>`:''}</div></div>`;
const card=(img,title,desc,path)=>`<article class="card"><img src="${img}" alt="" loading="lazy"><div class="card-body"><h3>${title}</h3><p>${desc}</p><a href="#${path}">Learn more <svg class="eksa-arrow" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a></div></article>`;
const areas=['Toronto','Brampton','Mississauga','Vaughan','Scarborough','Oshawa','North York','Markham','Hamilton'];
function coverage() {
  return `<section class="coverage-section mock-coverage" id="coverage" tabindex="-1">
    <div class="container mock-coverage-grid">
      <div><h2>Explore GTA<br>coverage</h2><strong>Dreams Delivered.</strong></div>
      <img src="/coverage-map.webp" alt="" width="305" height="130">
      <div class="mock-city">
        <label for="coverage-city">Find your city</label>
        <select id="coverage-city"><option value="">Select a city</option>${areas.map(city => `<option>${city}</option>`).join('')}<option value="other">My city isn’t listed</option></select>
        <p id="coverage-result" role="status"></p>
      </div>
    </div>
  </section>`;
}

function connectCoveragePicker() {
  const picker = document.getElementById('coverage-city');
  if (!picker) return;
  const result = document.getElementById('coverage-result');
  picker.addEventListener('change', () => {
    if (!picker.value) {
      result.textContent = '';
    } else if (picker.value === 'other') {
      result.textContent = 'Contact us to check availability for your city.';
    } else {
      result.textContent = `${picker.value} is in our service area. Contact us to confirm availability for your delivery schedule.`;
    }
  });
}
const partners = [
  ['fusion-feasts', 'Fusion Feasts'],
  ['free-will-eats', 'Free Will Eats'],
  ['tiffinstash', 'TiffinStash'],
  ['ida-pharmacy', 'I.D.A. Pharmacy'],
];
const trust = `<section class="partner-strip" aria-label="Trusted partners"><div class="container partner-row"><h2>Trusted by</h2>${partners.map(([file, name]) => `<img class="partner-logo ${file}" src="/partners/${file}.webp" alt="${name}">`).join('')}</div></section>`;
const services = [
  ['Food Delivery', 'Scheduled delivery for meal prep, tiffin and prepared food businesses across the GTA.', 'businesses', IMG.food],
  ['Pharmacy Delivery', 'Coordinated pharmacy pickups and deliveries with clear handling and delivery procedures.', 'pharmacies', IMG.pharmacy],
];
function home() {
  return `<section class="mock-hero">
    <div class="container mock-hero-grid">
      <div class="mock-hero-copy">
        <h1>Local delivery.<br>Done right.</h1>
        <p>Food and pharmacy delivery across the GTA.</p>
        <div class="mock-actions">${link('businesses','Get a Business Quote')} <a href="#home?section=coverage">Explore Coverage</a></div>
      </div>
      <div class="mock-hero-frame">
        <img src="/eksa-mockup-hero.webp" alt="Courier carrying delivery bags with the EKSA E emblem" fetchpriority="high" width="1440" height="810">
      </div>
    </div>
  </section>
  ${trust}
  <section id="eksa-impact" hidden class="container" style="padding:28px 0;text-align:center"><h2>Our Impact in Numbers</h2><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:32px"><div><strong id="impact-deliveries" style="font-size:clamp(32px,5vw,52px);color:#2855a5"></strong><div>Successful deliveries</div></div><div><strong id="impact-cities" style="font-size:clamp(32px,5vw,52px);color:#2855a5"></strong><div>Delivery areas served</div></div></div></section>
  <section class="container mock-services" aria-label="Delivery services">
    <a href="#businesses"><img src="/food-delivery-card.webp" alt="Food Delivery" width="483" height="201"></a>
    <a href="#pharmacies"><img src="/pharmacy-delivery-card.webp" alt="Pharmacy Delivery" width="483" height="201"></a>
  </section>
  ${coverage()}
  ${contactSection(true)}`;
}
function cta(title,desc,path,label){return `<section class="section dark-band"><div class="container cta-band"><div><span class="eyebrow light">Dreams delivered</span><h2>${title}</h2><p>${desc}</p></div>${link(path,label)}</div></section>`}
function pageHero(kicker,title,desc,img){return `<section class="page-hero"><div class="container"><div><span class="eyebrow">${kicker}</span><h1>${title}</h1><p>${desc}</p></div><img src="${img}" alt="" loading="lazy"></div></section>`}
const field=(name,label,type='text',required=true)=>`<div class="field"><label for="${name}">${label}${required?' *':''}</label><input id="${name}" name="${name}" type="${type}" ${required?'required':''}></div>`;
const select=(name,label,opts)=>`<div class="field"><label for="${name}">${label}</label><select id="${name}" name="${name}"><option value="">Select an option</option>${opts.map(o=>`<option>${o}</option>`).join('')}</select></div>`;
const textArea=(name,label)=>`<div class="field full"><label for="${name}">${label}</label><textarea id="${name}" name="${name}" placeholder="Share any details that would help our team..."></textarea></div>`;
const baseFields=field('contactName','Contact name')+field('email','Business email','email')+field('phone','Phone number','tel');
const volumes=['1–20 per day','21–50 per day','51–100 per day','100+ per day','Varies / not sure'];
function form(kind, compact = false){let title='',fields='';
if(kind==='business'){title='Request a food delivery quote';fields=field('company','Company name')+baseFields+select('businessType','Business type',['Meal prep','Tiffin service','Prepared food','Other food business','Other'])+field('pickup','Primary pickup city / location')+field('serviceAreas','Delivery cities / service areas')+select('volume','Estimated daily deliveries',volumes)+select('frequency','Delivery frequency',['Daily','Weekdays','Weekends','Several times a week','Occasional / on demand'])+textArea('details','Service requirements or questions')}
if(kind==='pharmacy'){title='Set up pharmacy delivery';fields=field('pharmacy','Pharmacy name')+baseFields+field('pickup','Pharmacy pickup city / location')+field('serviceAreas','Delivery cities / service areas')+select('volume','Estimated daily deliveries',volumes)+select('window','Preferred pickup window',['Morning','Afternoon','Evening','Multiple pickups','To be discussed'])+select('frequency','Pickup frequency',['Daily','Weekdays','Weekends','Several times a week','To be discussed'])+textArea('details','Handling and scheduling requirements (no patient information)')}
if(kind==='driver'){title='Driver application';fields=field('fullName','Full name')+field('email','Email','email')+field('phone','Phone number','tel')+select('vehicle','Vehicle type',['Sedan','SUV','Minivan','Cargo van','Electric vehicle','Other'])+field('city','Home city / preferred service area')+select('availability','Availability',['Weekdays','Weekends','Both weekdays and weekends','Flexible'])+select('experience','Delivery experience',['New to delivery','Less than 1 year','1–3 years','3+ years'])+select('licenseConfirmed','Do you hold a valid driver’s licence?',['Yes','No'])+textArea('details','Additional information (optional; no document uploads)')}
if(kind==='contact'){title='General inquiry';fields=field('fullName','Full name')+field('email','Email','email')+field('phone','Phone number','tel',false)+select('topic','Inquiry type',['Business partnership','Pharmacy partnership','Driver opportunity','General question'])+textArea('details','Your message')}
if(compact){fields=field('fullName','Name')+field('email','Email','email')+field('company','Company (optional)','text',false)+`<div class="field full"><label for="details">Message *</label><textarea id="details" name="details" placeholder="Tell us about your delivery needs…" required></textarea></div>`}
return `<div class="form-panel${compact?' compact-form':''}">${compact?'':`<h3>${title}</h3><p class="hint">Complete the fields below and our team will follow up.</p>`}<form data-kind="${kind}"><input name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px" /><div class="form-grid">${fields}</div><div class="form-submit"><button class="btn" type="submit">${compact?'Send Message':'Submit inquiry'} <svg class="eksa-arrow" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></button></div><div class="form-status" role="status" aria-live="polite"></div><p class="privacy-note">Do not include patient, prescription, or other sensitive personal information, or upload driver documents. Your contact details are used to respond to your inquiry.</p></form></div>`}
const processIcons = {
  calendar: '<rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 3v6m8-6v6M4 11h16"/>',
  truck: '<path d="M2 5h13v13H2zm13 5h4l3 4v4h-7"/><circle cx="6" cy="18" r="2" fill="var(--process-bg)"/><circle cx="18" cy="18" r="2" fill="var(--process-bg)"/>',
  delivered: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  confirmed: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 3 3 7-7"/>',
  team: '<circle cx="12" cy="6" r="3"/><circle cx="4.5" cy="9" r="2"/><circle cx="19.5" cy="9" r="2"/><path d="M6.5 22v-4a5.5 5.5 0 0 1 11 0v4M1 20v-3a4 4 0 0 1 5.5-3.7M23 20v-3a4 4 0 0 0-5.5-3.7"/>',
};

function deliveryProcess(pharmacy) {
  const items = pharmacy ? [
    ['calendar', 'Scheduled pickups', 'Set up recurring pickup windows that fit your pharmacy’s workflow.'],
    ['confirmed', 'Delivery confirmation', 'Review the delivery record after the prescription handoff is complete.'],
    ['team', 'Support for your pharmacy team', 'Contact our team for schedule changes, delivery questions, or exceptions.'],
  ] : [
    ['calendar', 'Schedule pickup', 'Tell us when and where to collect your prepared orders.'],
    ['truck', 'We deliver your orders', 'Our drivers collect your orders and deliver them along your scheduled GTA route.'],
    ['delivered', 'Get delivery confirmation', 'Use delivery confirmations to reconcile orders from your food delivery run.'],
  ];
  return `<section class="delivery-process ${pharmacy?'pharmacy-process':'food-process'}" aria-labelledby="delivery-process-title">
    <div class="container">
      <span class="eyebrow">${pharmacy?'Pharmacy delivery':'How it works'}</span>
      <h2 id="delivery-process-title">${pharmacy?'Built around your pharmacy’s workflow.':'A simple, reliable delivery flow for your food business.'}</h2>
      <div class="process-content">
        ${pharmacy?'':`<svg class="process-route" viewBox="0 0 1000 75" preserveAspectRatio="none" aria-hidden="true"><path d="M 0 38 C 72 38 101 10 164 28 S 259 64 333 38 S 430 13 500 38 S 597 63 667 38 S 768 12 833 38 S 927 53 982 25"/><path class="process-pin" d="M982 25c-4-7-11-14-11-20a11 11 0 1 1 22 0c0 6-7 13-11 20Z"/><circle cx="982" cy="5" r="4"/></svg>`}
        <${pharmacy?'ul':'ol'} class="process-items" role="list">${items.map(([icon,title,body]) => `<li>
          <span class="process-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${processIcons[icon]}</svg></span>
          <div><h3>${title}</h3><p>${body}</p></div>
        </li>`).join('')}</${pharmacy?'ul':'ol'}>
      </div>
    </div>
  </section>`;
}

function foodDelivery() {
  return `${pageHero('Food delivery', 'Meal prep delivery for GTA businesses.', 'We pick up prepared orders from your kitchen and run scheduled deliveries for meal prep companies, tiffin services, and other prepared food businesses.', IMG.food)}
  ${deliveryProcess(false)}
  <section class="section soft"><div class="container form-wrap">
    <div>
      <span class="eyebrow">Food delivery quote</span>
      <h2>Plan deliveries around your kitchen schedule.</h2>
      <p class="section-intro">Share your kitchen pickup location, delivery days, and typical order count. We’ll review your delivery zones and build a quote around your routes.</p>
      <ul class="checks">
        <li>Pickup timing based on when your orders are packed and ready</li>
        <li>Delivery windows and coverage for each recurring route</li>
        <li>Insulated bag and bag return arrangements, where needed</li>
      </ul>
    </div>
    ${form('business')}
  </div></section>`;
}

function pharmacyDelivery() {
  return `${pageHero('Pharmacy delivery', 'Prescription delivery for GTA pharmacies.', 'Arrange recurring pickups from your pharmacy and agree on how your team receives delivery confirmations and updates when a handoff can’t be completed.', IMG.pharmacy)}
  ${deliveryProcess(true)}
  <section class="section soft"><div class="container form-wrap">
    <div>
      <span class="eyebrow">Pharmacy partnership</span>
      <h2>Set up a delivery workflow for your pharmacy.</h2>
      <p class="section-intro">Tell us your preferred pickup windows, delivery area, and the handoff instructions your pharmacy needs drivers to follow. During onboarding, we’ll agree on how we document completed deliveries and handle unsuccessful attempts.</p>
      <ul class="checks">
        <li>Pickup windows that fit your dispensing schedule</li>
        <li>Handoff instructions and delivery confirmation requirements</li>
        <li>Escalation and return procedures for unsuccessful deliveries</li>
      </ul>
      <div class="notice">Please leave patient names, addresses, and prescription details out of this inquiry.</div>
    </div>
    ${form('pharmacy')}
  </div></section>`;
}
function driver(){return `${pageHero('Driver opportunities','Drive your next opportunity with EKSA.','Join our network of independent delivery professionals serving the Greater Toronto Area.',IMG.driver)}<section class="section soft"><div class="container form-wrap"><div><span class="eyebrow">Join the network</span><h2>Built for dependable owner-operators.</h2><p class="section-intro">We look for reliable, service-focused drivers who communicate clearly, follow procedures and can commit to their assigned schedules.</p><ul class="checks"><li>Delivery opportunities across GTA service areas</li><li>Route and dispatch coordination</li><li>Clear onboarding and delivery expectations</li><li>Opportunities based on operational demand</li></ul><div class="notice">Submitting an inquiry is not a job offer. Vehicle, insurance, driving record, training and eligibility requirements will be verified during onboarding.</div></div>${form('driver')}</div></section>`}
function servicePage(){return `${pageHero('Our services','Last-mile solutions for the way you operate.','Scheduled food and pharmacy delivery across Toronto and the GTA.',IMG.logistics)}<section class="section"><div class="container"><div class="cards service-cards">${services.map(s=>card(s[3],s[0],s[1],s[2])).join('')}</div></div></section>${cta('Need a custom delivery plan?','Tell us about your business and delivery needs.','businesses','Discuss a Solution')}`}
function about(){return `${pageHero('About EKSA','Driven by service. Built on relationships.','EKSA Logistics Inc. is a GTA-focused last-mile delivery business committed to practical, flexible service.',IMG.city)}<section class="section"><div class="container split"><div><span class="eyebrow">Our approach</span><h2>Local delivery for food and pharmacy businesses.</h2><p class="section-intro">Every delivery represents a customer expectation and a business relationship. We work to coordinate dependable delivery operations while staying responsive to the businesses and communities we serve.</p><ul class="checks"><li>Locally focused delivery operations</li><li>Clear communication with partners</li><li>Careful route and driver coordination</li><li>Flexible solutions as your business grows</li></ul></div><img src="${IMG.warehouse}" alt="Logistics operations" loading="lazy"></div></section>${coverage()}`}
function contactSection(onHome = false) {
  return `<section class="section mock-contact"><div class="container form-wrap">
    <div><h2>Contact Us</h2><p class="section-intro">Get in touch with the EKSA Logistics team about delivery for your business.</p>
      <a class="contact-email" href="mailto:info@eksalogistic.ca">info@eksalogistic.ca</a>
      <p class="contact-region">Greater Toronto Area, Ontario</p>
    </div>
    ${form('contact', onHome)}
  </div></section>`;
}

function contact() {
  return contactSection();
}

function portal() {
  return `<section class="portal-entry" aria-labelledby="portal-title">
    <div class="portal-skyline">
      <div class="portal-intro">
        <p aria-hidden="true">Delivery<br>Portal</p>
        <span>For authorized clients, drivers and EKSA staff.</span>
      </div>
      <img src="/portal-skyline.webp" alt="" width="475" height="780">
    </div>
    <div class="portal-access">
      <div class="portal-card">
        <img src="/eksa-logo.jpg" alt="EKSA Logistics" width="961" height="252">
        <h1 id="portal-title">Delivery Portal</h1>
        <p>Sign in with your EKSA customer, driver or staff account.</p>
        <a class="btn" href="https://dispatch.eksalogistic.ca/">Sign in to EKSA Dispatch</a>
        <a class="portal-back" href="#home">← Back to EKSA Logistics</a>
      </div>
    </div>
  </section>`;
}
const pages={home,businesses:foodDelivery,pharmacies:pharmacyDelivery,drivers:driver,services:servicePage,about,contact,portal};
function render(){const name=location.hash.slice(1).split('?')[0]||'home';const route=pages[name]?name:'home';document.querySelector('#app').innerHTML=pages[route]();document.title=(route==='home'?'EKSA Logistics':route[0].toUpperCase()+route.slice(1)+' | EKSA Logistics')+' — Dreams Delivered';document.querySelectorAll('#main-nav a').forEach(a=>{const active=a.getAttribute('href')==='#'+route;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});document.querySelector('#main-nav').classList.remove('open');document.querySelector('.menu-toggle').setAttribute('aria-expanded','false');connectCoveragePicker();loadEksaImpact();const section=location.hash.split('?')[1];if(route==='home'&&section==='section=coverage'){document.getElementById('coverage').scrollIntoView();}else{window.scrollTo({top:0,behavior:'instant'});}document.querySelectorAll('form').forEach(f=>{f.dataset.startedAt=String(Date.now());f.addEventListener('submit',submitEksaForm)})}
document.querySelector('.menu-toggle').addEventListener('click',()=>{const n=document.querySelector('#main-nav');n.classList.toggle('open');document.querySelector('.menu-toggle').setAttribute('aria-expanded',String(n.classList.contains('open')))});document.getElementById('year').textContent=new Date().getFullYear();window.addEventListener('hashchange',render);render();
async function loadEksaImpact(){const el=document.getElementById('eksa-impact');if(!el)return;try{const r=await fetch('https://suaghyqignjgqgwffzbt.supabase.co/rest/v1/delivery_public_totals?id=eq.1&select=deliveries,cities',{headers:{apikey:'sb_publishable_UIbvS8Aphy-A4vidQGGXDA_f3CWTeaK'},cache:'no-store'});if(!r.ok)return;const [d]=await r.json();if(!d||!el.isConnected||d.deliveries<100)return;el.hidden=false;const animate=(id,n,suffix)=>{const node=el.querySelector('#'+id);if(matchMedia('(prefers-reduced-motion: reduce)').matches){node.textContent=n.toLocaleString('en-CA')+suffix;return;}let start;function tick(t){start??=t;const p=Math.min(1,(t-start)/700);node.textContent=Math.floor(n*p).toLocaleString('en-CA')+suffix;if(p<1&&node.isConnected)requestAnimationFrame(tick);}requestAnimationFrame(tick);};animate('impact-deliveries',Number(d.deliveries),'+');animate('impact-cities',Number(d.cities),'');}catch(e){/* Hide unavailable metrics rather than inventing numbers. */}}
