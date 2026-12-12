(() => {
  const panel=document.querySelector('.visitor');
  const ua=navigator.userAgent;
  const os=navigator.userAgentData?.platform || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1?'iPadOS':
    /iPhone|iPod|iPad/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':
    /Mac OS/.test(ua)?'macOS':/CrOS/.test(ua)?'ChromeOS':/Linux/.test(ua)?'Linux':'Unknown');
  const browser=/Edg\//.test(ua)?'Edge':/Firefox|FxiOS/.test(ua)?'Firefox':/OPR\//.test(ua)?'Opera':
    /Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Browser';
  panel.querySelector('.platform').textContent=os+' / '+browser;
  const address=panel.querySelector('output'), button=panel.querySelector('button');
  let ip='',hidden=true;
  function display(){
    address.textContent=hidden?(ip.includes(':')?ip.split(':').slice(0,2).join(':')+':••••':ip.split('.').slice(0,2).join('.')+'.•••.•••'):ip;
    button.textContent=hidden?'Show':'Hide';
    button.setAttribute('aria-pressed',String(!hidden));
  }
  async function lookup(){
    button.disabled=true;address.textContent='Checking…';
    try{
      const res=await fetch('https://www.cloudflare.com/cdn-cgi/trace',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(7000)});
      if(!res.ok)throw Error();
      const value=(await res.text()).match(/^ip=([\da-f:.]{3,45})\s*$/im)?.[1];
      if(!value)throw Error();
      ip=value;display();
    }catch{address.textContent='Unavailable';button.textContent='Retry'}
    finally{button.disabled=false}
  }
  button.onclick=()=>{if(!ip)return lookup();hidden=!hidden;display()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&ip){hidden=true;display()}});
  lookup();
})();
