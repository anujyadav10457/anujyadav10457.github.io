function toggleTheme(){
  var r=document.documentElement, t=r.dataset.theme==='light'?'dark':'light';
  r.dataset.theme=t;
  try{localStorage.theme=t}catch(e){}
}
