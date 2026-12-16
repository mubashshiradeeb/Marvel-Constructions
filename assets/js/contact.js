(function(){
  var C=window.MARVEL,form=document.getElementById('inquiry');
  var $=function(id){return document.getElementById(id);};
  var btn=$('submit-btn'),msg=$('msg'),receipt=$('receipt'),dossier='';

  /* Preselect discipline from ?type=... (links from discipline pages) */
  try{var q=new URLSearchParams(location.search).get('type'),sel=$('type');
    if(q&&sel)Array.prototype.forEach.call(sel.options,function(o){if(o.value===q)sel.value=q;});}catch(e){}

  function copy(text,b,label){
    function done(){b.textContent='Copied';setTimeout(function(){b.textContent=label;},2000);}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){fallback();});}else fallback();
    function fallback(){var ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');}catch(e){}document.body.removeChild(ta);done();}
  }
  $('copy-dossier').addEventListener('click',function(){if(dossier)copy(dossier,this,'Copy details');});

  function setErr(id,text){$(id).classList.toggle('invalid',!!text);$('err-'+id).textContent=text||'';}
  ['name','phone','email','message'].forEach(function(id){$(id).addEventListener('input',function(){setErr(id,'');});});

  function build(d){
    return ['MARVEL | PROJECT INQUIRY','Reference: '+d.ref,'Date: '+d.date,'----------------------------------------',
      'Name: '+d.name,'Phone: '+d.phone,'Email: '+d.email,'Discipline: '+d.type,'','Project brief:',d.message].join('\n');
  }
  function show(d,sent){
    dossier=build(d);
    $('receipt-ref').textContent='REF: '+d.ref;
    $('receipt-name').textContent='Thank you, '+d.name;
    $('receipt-summary').textContent=sent
      ?'Your brief for "'+d.type+'" has been sent to our Hyderabad studio. We will contact you by phone or email shortly. Quote the reference above if you follow up.'
      :'We could not send your brief automatically. Please use "Send a copy by email" below so it reaches '+C.email+'.';
    $('mailto-dispatch').href='mailto:'+C.email+'?subject='+encodeURIComponent('['+d.ref+'] '+d.type+' - '+d.name)+'&body='+encodeURIComponent(dossier);
    receipt.classList.add('show');receipt.scrollIntoView({behavior:'smooth',block:'nearest'});
  }

  /* Google Forms: URL-encoded POST in no-cors mode. The response is opaque, so a
     resolved request means it was delivered; a rejection means a network failure. */
  function sendToGoogle(d){
    var body=new URLSearchParams();
    body.append(C.fields.name,d.name);body.append(C.fields.phone,d.phone);body.append(C.fields.email,d.email);
    body.append(C.fields.type,d.type);body.append(C.fields.message,'['+d.ref+'] '+d.message);
    return fetch(C.formAction,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()});
  }

  form.addEventListener('submit',function(e){
    e.preventDefault();msg.textContent='';
    var v={name:$('name').value.trim(),phone:$('phone').value.trim(),email:$('email').value.trim(),type:$('type').value,message:$('message').value.trim()},ok=true;
    if(!v.name){setErr('name','Please enter your full name.');ok=false;}
    if(v.phone.replace(/\D/g,'').length<7){setErr('phone','Please enter a valid contact number.');ok=false;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)){setErr('email','Please enter a valid email address.');ok=false;}
    if(v.message.length<10){setErr('message','Please share a brief overview (at least 10 characters).');ok=false;}
    if(!ok){msg.textContent='Please review the highlighted fields.';return;}

    var now=new Date();
    v.ref='MRV-'+now.getFullYear()+'-'+Math.floor(1000+Math.random()*9000);
    v.date=now.toLocaleDateString('en-IN',{year:'numeric',month:'short',day:'numeric'});
    btn.disabled=true;btn.textContent='Sending…';

    sendToGoogle(v).then(function(){
      show(v,true);form.reset();msg.textContent='Inquiry sent.';
    }).catch(function(){
      show(v,false);msg.textContent='Network problem: please use the email button below.';
    }).then(function(){btn.disabled=false;btn.textContent='Send inquiry';});
  });
})();
