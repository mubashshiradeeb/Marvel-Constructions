(function(){
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  var t=document.getElementById('nav-toggle');
  if(t)document.querySelectorAll('nav a').forEach(function(a){a.addEventListener('click',function(){t.checked=false;});});
})();
