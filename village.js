/* One responsive coordinate system drives landmarks, roads, guidance and travel over the 16-bit pixel map. */
const Village = (() => {
  const map = document.querySelector('.world-map');
  const desktop = {about:[24,27],education:[78,28],projects:[25,58],experience:[79,59],contact:[66,75],activities:[26,77]};
  const phone = {about:[25,24],education:[75,26],projects:[25,55],experience:[75,55],contact:[68,80],activities:[28,82]};
  const keys = Object.keys(desktop);
  let points = {}, branches = {}, spine = 0, size = '';
  const cubic = (a,b) => [a,[a[0],(a[1]+b[1])/2],[b[0],(a[1]+b[1])/2],b];
  const reverse = segment => [...segment].reverse();
  const path = segments => segments.length ? `M ${segments[0][0].join(' ')} ` + segments.map(s=>`C ${s.slice(1).map(p=>p.join(' ')).join(' ')}`).join(' ') : '';
  function center(k){return points[k];}
  function anchor(k){return k?branches[k][3]:[spine,map.clientHeight*.47];}
  function route(from,to){
    const start=from?branches[from][0]:anchor(null),end=branches[to][0];
    return [...(from?[reverse(branches[from])]:[]),cubic(start,end),branches[to]];
  }
  function layout(){
    const cam=document.querySelector('#world-camera')||map;
    const w=cam.clientWidth,h=cam.clientHeight,mobile=window.innerWidth<=760,next=`${w}:${h}`;
    if(!w||!h||size===next)return;
    size=next;spine=w*.5;
    const coords=mobile?phone:desktop;
    points=Object.fromEntries(keys.map(k=>[k,[w*coords[k][0]/100,h*coords[k][1]/100]]));
    branches=Object.fromEntries(keys.map(k=>{
      const [x,y]=points[k];
      const end=[x,y+(k==='activities'?-8:26)],start=[spine,Math.min(h*.82,y+24)];
      return [k,[start,[spine,end[1]],[x+(spine-x)*.45,end[1]],end]];
    }));
    const scene=document.querySelector('#village-scene');if(scene)scene.setAttribute('viewBox',`0 0 ${w} ${h}`);
    const fBtn=document.querySelector('#fountain-btn');if(fBtn){fBtn.style.left='50%';fBtn.style.top='35%';}
    keys.forEach(k=>{
      const button=document.querySelector(`[data-section="${k}"]`);
      button.style.left=coords[k][0]+'%';
      button.style.top=(coords[k][1]+(k==='activities'?7:5))+'%';
    });
  }
  function fountainPos(){const w=map.clientWidth,h=map.clientHeight;return [w*.5,h*.35];}
  function travelFrames(segments){
    const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('d',path(segments));
    const length=el.getTotalLength(),end=segments.at(-1)[3];
    return {duration:Math.min(1500,Math.max(600,length*1.3)),frames:Array.from({length:81},(_,i)=>{const p=el.getPointAtLength(length*i/80);return {transform:`translate(${p.x-end[0]}px,${p.y-end[1]}px)`,offset:i/80};})};
  }
  return {layout,center,anchor,route,path,travelFrames,fountainPos,keys};
})();
