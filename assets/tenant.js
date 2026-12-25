// Tenant improvement page: optional headline (?v=b lease, ?v=c City comments),
// drawing layer switches, and carrying the chosen problem into the form.
(function(){
  var $=function(i){return document.getElementById(i)};
  var V={
    b:{h:"Signed a lease and need a permit?",
       s:"Send us the address. We confirm which drawings your space needs, in any province or territory, then draw them. One contract covers your permit drawings, from first draft to stamp where one is required.",
       n:"Grey is the shell your landlord hands over. Black walls are the new work. The permit drawings show both."},
    c:{h:"City sent your drawings back?",
       s:"Send us the City's letter and the set you submitted, even if another firm drew it. We work out what is missing and prepare the drawings that answer it. We serve every province and territory.",
       n:"A red cloud marks a revised area. This made-up one shows a washroom exhaust duct added after a City comment."}
  };
  var v=new URLSearchParams(location.search).get("v");
  if(v==="b"||v==="c"){document.body.dataset.v=v;$("h1").textContent=V[v].h;$("sub").textContent=V[v].s;$("note").textContent=V[v].n;}
  [["lm","L-m"],["le","L-e"]].forEach(function(p){var c=$(p[0]);var f=function(){$(p[1]).classList.toggle("hide",!c.checked)};c.addEventListener("change",f);f();});
  document.querySelectorAll("[data-sit]").forEach(function(a){a.addEventListener("click",function(){$("sit").value=a.dataset.sit})});
  // Phone bar shows only while neither the first button nor the form is on screen.
  if("IntersectionObserver" in window){var seen=new Set();var io=new IntersectionObserver(function(x){x.forEach(function(i){i.isIntersecting?seen.add(i.target):seen.delete(i.target)});$("bar").classList.toggle("off",seen.size>0)});io.observe($("enquiry"));io.observe(document.querySelector(".act"));}
})();
