// Adapted from YHMX src/terminal.js, Copyright (c) 2026 YHMX, MIT.
// Notice: ../licenses/YHMX-MIT.txt. Five module sectors replace six example entries.
const radians = Math.PI / 180;
const point = (r,a) => [r * Math.sin(a*radians), -r * Math.cos(a*radians)];
const vector = (r,a) => point(r,a).map(x => +x.toFixed(2)).join(',');
const arc = (r,a,b) => 'M'+vector(r,a)+'A'+r+' '+r+' 0 0 1 '+vector(r,b);
export function blade(bearing,small,index){
  const half=small?27:28.5,inner=528,outer=774
  const [x,y]=point(651,bearing)
  const path='M'+vector(inner,-half)+'L'+vector(outer-30,-half)+
    'L'+vector(outer,-half+2.1)+'A'+outer+','+outer+' 0 0 1 '+vector(outer,half)+
    'L'+vector(inner+31,half)+'L'+vector(inner,half-3.2)+'A'+inner+','+inner+' 0 0 0 '+vector(inner,-half)+'Z'
  let marks=''
  for(let n=-6;n<=6;n++){
    const a=n*1.5
    marks+='M'+vector(n%3===0?742:749,a)+'L'+vector(757,a)
  }
  const tick='M-16 -529L0 -547L16 -529Z'
  // 外缘受光用同一个屏幕方向。弧片转动后，明边仍在左上，侧壁朝右下。
  const id='sector-'+index
  const a=bearing*radians,dx=2*Math.cos(a)+9*Math.sin(a),dy=9*Math.cos(a)-2*Math.sin(a)
  const shift=q=>'translate('+(q*dx).toFixed(3)+' '+(q*dy).toFixed(3)+')'
  const coating=(name,stop)=>'<linearGradient id="'+id+name+'" gradientTransform="rotate('+(-bearing)+' .5 .5)" x1="15%" y1="1%" x2="72%" y2="100%">'+
    stop.map(([u,tone,alpha])=>'<stop offset="'+u+'" stop-color="'+tone+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient>'
  const defs='<defs><clipPath id="'+id+'cut"><path d="'+path+'"/></clipPath>'+
    coating('tint',[[0,'#ffffff',.32],[.18,'#ffffff',.106],[.52,'#e6e6e6',.029],[.532,'#191919',.064],[.92,'#191919',.08],[1,'#d9d9d9',.26]])+
    coating('edge',[[0,'#ffffff',.97],[.34,'#f2f2f2',.51],[.58,'#7c7c7c',.1],[.78,'#f2f2f2',.08],[1,'#ffffff',.88]])+
    coating('wall',[[0,'#191919',.83],[.4,'#ffffff',.45],[.54,'#ffffff',.8],[.73,'#7c7c7c',.18],[1,'#191919',.82]])+'</defs>'
  const inlay='<g class="glass-top" clip-path="url(#'+id+'cut)">'+
    '<path d="'+path+'" fill="url(#'+id+'tint)"/>'+
    '<path d="'+path+'" fill="none" stroke="currentColor" stroke-width="14" opacity=".061"/>'+
    '<path d="'+path+'" fill="none" stroke="url(#'+id+'edge)" stroke-width="5.3"/>'+
    '<path d="'+arc(766,-half+4,half-3)+'" fill="none" stroke="url(#'+id+'edge)" stroke-width="1.4"/>'+
    '<g class="glass-reflex" transform="rotate('+(-bearing)+' 0 -630)">'+
      '<path d="M-360 -528L273 -890" stroke="#ffffff" stroke-width="34" stroke-opacity=".1"/>'+
      '<path d="M-360 -496L273 -858" stroke="#ffffff" stroke-width="4" stroke-opacity=".17"/>'+
    '</g></g>'
  return '<svg class="key-blade" aria-hidden="true" viewBox="'+(x-250)+' '+(y-250)+' 500 500">'+
    defs+'<g transform="rotate('+bearing+')">'+
      '<path class="key-shadow" d="'+path+'" transform="'+shift(1.64)+'"/>'+
      '<path class="key-riser" d="'+path+'" transform="'+shift(1.23)+'"/>'+
      '<path class="key-trim" d="'+path+'" transform="'+shift(.83)+'" fill="url(#'+id+'wall)"/>'+
      '<path class="key-felt" d="'+path+'" transform="'+shift(.55)+'"/>'+
      '<path class="key-plate" d="'+path+'"/>'+inlay+
      '<g class="key-detail" fill="none" stroke="currentColor" stroke-width="1.53">'+
        '<path d="'+arc(755,-half+4,-10.5)+arc(755,10.5,half-2)+'" stroke-width="5"/>'+
        '<path d="'+arc(539,-half+.8,-4)+arc(539,4,half-3)+'" stroke-width="2"/>'+
        '<path d="'+marks+'"/><path d="'+tick+'" fill="currentColor"/>'+
        '<circle cx="'+point(574,-half+2.85)[0]+'" cy="'+point(574,-half+2.85)[1]+'" r="5" fill="currentColor"/>'+
      '</g>'+
    '</g></svg>'
}
