(function(){
var b=document.getElementById('mb'),n=document.getElementById('nv');
if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)})}
var f=document.getElementById('f');
if(f){var st=f.querySelector('.fstat'),sb=f.querySelector('button[type=submit]'),bt=sb.textContent,busy=false;
var say=function(t,bad){st.textContent=t;st.classList.toggle('bad',!!bad);requestAnimationFrame(function(){st.scrollIntoView({block:'center'})})};
// If the form cannot send, offer the same message as an email so nothing typed is lost.
var viaEmail=function(d){var files=f.elements.files&&f.elements.files.files.length;
say('Your message did not send. Nothing you typed is lost. ',true);
var a=document.createElement('a');a.textContent='Send it from your email app';
a.href='mailto:contact@maserconstruction.com?subject='+encodeURIComponent('Project enquiry from '+d.get('n'))+'&body='+encodeURIComponent('Project: '+d.get('t')+' ('+d.get('p')+')\n\n'+String(d.get('m')).slice(0,1500)+'\n\nReply to: '+d.get('e')+'\nPhone: '+(d.get('ph')||''));
st.appendChild(a);st.appendChild(document.createTextNode((files?' and attach your files there':'')+', email contact@maserconstruction.com, or call 778-803-5408.'))};
f.addEventListener('submit',function(e){e.preventDefault();if(busy)return;
var fl=f.elements.files?[].slice.call(f.elements.files.files):[],n=0;fl.forEach(function(x){n+=x.size});
if(fl.length>5){say('Please attach up to 5 files.',true);return}
if(n>4194304){say('Those files are too large. The limit is 4 MB in total. You can email larger files to contact@maserconstruction.com.',true);return}
var d=new FormData(f);d.set('page',location.pathname);busy=true;sb.disabled=true;sb.textContent='Sending';say('Sending your message.');
var done=function(){busy=false;sb.disabled=false;sb.textContent=bt};
var c=window.AbortController?new AbortController():null,tm=c&&setTimeout(function(){c.abort()},60000);
fetch(f.action,{method:'POST',body:d,headers:{Accept:'application/json'},signal:c?c.signal:undefined}).then(function(r){return r.json().then(function(j){return{s:r.status,j:j}})}).then(function(r){
clearTimeout(tm);done();
if(r.s===200&&r.j.ok){f.reset();say('Thank you. Your message has been sent. We will reply to the email address you gave.');}
else if(r.s===400||r.s===413){say(r.j.message,true)}else{viaEmail(d)}}).catch(function(){clearTimeout(tm);done();viaEmail(d)})})}

if(matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
var cu=document.createElement('div');cu.className='cur';cu.setAttribute('aria-hidden','true');document.body.appendChild(cu);
addEventListener('pointermove',function(e){cu.style.setProperty('--x',e.clientX+'px');cu.style.setProperty('--y',e.clientY+'px');cu.classList.add('on');cu.style.setProperty('--s',(e.target.closest&&e.target.closest('a,button,summary,input,select,textarea,label'))?1.9:1)});
addEventListener('pointerdown',function(){cu.style.setProperty('--s',.7)});addEventListener('pointerup',function(){cu.style.setProperty('--s',1)});}
var pn=[].slice.call(document.querySelectorAll('.panel'));
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});pn.forEach(function(p){io.observe(p)})}else{pn.forEach(function(p){p.classList.add('in')})}
})();