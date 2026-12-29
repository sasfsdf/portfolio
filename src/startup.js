// Vanilla DOM adapter for Rohan Gotwal's MIT-licensed Sheep Loader.
// Upstream: https://rohangotwal.com/ui/sheep-loader
let root,flockHost,flock,percent,note,fallback,progress=0,ready=false,ending=false,started=false,timer,observer;
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function render(value,full=false){
  if(!flockHost)return;
  const shown=Math.min(full?100:99,Math.floor(value));
  flockHost.setAttribute('aria-valuenow',shown);flockHost.style.setProperty('--startup-progress',shown+'%');
  if(percent)percent.textContent=shown+'%';
}
function close(success,reason){
  if(ending)return;ending=true;clearTimeout(timer);clearTimeout(window.__emtuStartupGuard);observer?.disconnect();
  document.documentElement.dataset.startupResult=reason;
  if(root){root.dataset.result=reason;if(success)render(100,true);root.classList.add('is-done');root.setAttribute('aria-hidden','true')}
  const remove=()=>{flock?.destroy();flock=null;document.documentElement.classList.remove('startup-active');root?.remove()};
  if(motion()||!root)remove();else setTimeout(remove,280);
}
export function beginStartup(){
  if(started)return;started=true;root=document.getElementById('startup-loader');flockHost=document.getElementById('startup-flock');
  percent=document.getElementById('startup-percent');note=document.getElementById('startup-note');fallback=flockHost?.querySelector('.startup-fallback');
  if(!root||!flockHost)return;
  // Reduced motion and very low-memory devices keep the simple, accessible progress bar.
  if(motion()||(navigator.deviceMemory&&navigator.deviceMemory<=2))return;
  import('./sheep.js').then(({createFlock,ASPECT,BAR_WIDTH,TEXT_TOP})=>{
    if(ending||ready&&!document.documentElement.classList.contains('startup-active'))return;
    flockHost.style.aspectRatio=String(ASPECT);
    const row=flockHost.querySelector('.startup-progress');row.style.width=(BAR_WIDTH*100)+'%';row.style.top=(TEXT_TOP*100)+'%';fallback.style.width=(BAR_WIDTH*100)+'%';
    flock=createFlock(flockHost,{still:false,onDone:()=>{if(ready)close(true,'flock-done')}});
    if(!flock){if(ready)close(true,'no-webgl');return}
    observer=new MutationObserver(()=>{
      const canvas=flockHost.querySelector('canvas');if(!canvas)return;
      // Keep the fallback bar while the shader warms up, then avoid double progress bars.
      if(canvas.style.opacity==='1'){fallback.hidden=true;observer.disconnect()}
      else {observer.observe(canvas,{attributes:true,attributeFilter:['style']})}
    });
    observer.observe(flockHost,{childList:true});
    flock.set(progress);
  }).catch(()=>{if(ready)close(true,'loader-fallback')});
}
export function updateStartup(value){
  if(ending||ready||!started)return;progress=Math.max(progress,Math.min(99,value));render(progress);flock?.set(progress);
  if(note&&progress>=96)note.textContent='Getting the world ready';
}
export function finishStartup(){
  if(ending||ready||!started)return;ready=true;progress=100;render(100);
  if(note)note.textContent='Ready to explore';
  // Never artificially hold the world when WebGL is unavailable or reduced motion is enabled.
  if(!flock||motion()){close(true,'ready');return}
  flock.set(100);
  // Upstream's final sheep is playful, but a slow GPU must not trap a ready site.
  timer=setTimeout(()=>close(true,'ready-timeout'),5200);
}
export function failStartup(){if(!started||ending)return;close(false,'map-fallback')}
