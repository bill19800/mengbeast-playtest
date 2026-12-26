(function(g){'use strict';
const DATA={
  "scene": "泡泡水泽 · 浅水砂底",
  "worldSize": [
    900,
    1500
  ],
  "groundPolygon": [
    [
      25,
      620
    ],
    [
      875,
      620
    ],
    [
      875,
      1038
    ],
    [
      858,
      1078
    ],
    [
      824,
      1100
    ],
    [
      844,
      1128
    ],
    [
      815,
      1160
    ],
    [
      770,
      1188
    ],
    [
      744,
      1220
    ],
    [
      730,
      1270
    ],
    [
      709,
      1318
    ],
    [
      686,
      1352
    ],
    [
      650,
      1378
    ],
    [
      580,
      1378
    ],
    [
      521,
      1376
    ],
    [
      459,
      1380
    ],
    [
      390,
      1382
    ],
    [
      330,
      1378
    ],
    [
      285,
      1350
    ],
    [
      248,
      1342
    ],
    [
      216,
      1320
    ],
    [
      193,
      1294
    ],
    [
      178,
      1266
    ],
    [
      149,
      1230
    ],
    [
      100,
      1214
    ],
    [
      65,
      1199
    ],
    [
      34,
      1180
    ],
    [
      25,
      1120
    ]
  ],
  "footRadius": 24,
  "roots": [],
  "formationExample": {
    "allied": [
      [
        150,
        820
      ],
      [
        150,
        1040
      ],
      [
        240,
        1290
      ],
      [
        287,
        960
      ],
      [
        287,
        1160
      ]
    ],
    "enemy": [
      [
        750,
        820
      ],
      [
        749,
        1036
      ],
      [
        675,
        1260
      ],
      [
        613,
        960
      ],
      [
        613,
        1160
      ]
    ]
  },
  "source": "Approved 900x1500 bubble-marsh scene; lower left/right plants and deep foreground enclosed by independent conservative foot polygon."
};
const W=900,H=1500,R=DATA.footRadius,STEP=12,WCOL=Math.floor(W/STEP)+1,HROW=Math.floor(H/STEP)+1,ground=DATA.groundPolygon,roots=DATA.roots.map(r=>r.polygon);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function inside(x,y,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v}return v}
function d2(x,y,a,b){let dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return (x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2}
const bounds=p=>{let xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);return [Math.min(...xs)-R,Math.min(...ys)-R,Math.max(...xs)+R,Math.max(...ys)+R]};
const obstacles=roots.map(p=>({p,b:bounds(p)}));
function nearBoundary(x,y,p){for(let i=0,j=p.length-1;i<p.length;j=i++)if(d2(x,y,p[i],p[j])<R*R-1e-6)return true;return false}
function walkable(p){const x=p.x,y=p.y;if(!Number.isFinite(x)||!Number.isFinite(y)||!inside(x,y,ground)||nearBoundary(x,y,ground))return false;for(const o of obstacles){const b=o.b;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(inside(x,y,o.p)||nearBoundary(x,y,o.p))return false}return true}
function segment(a,b){const n=Math.max(1,Math.ceil(dist(a,b)/4));for(let k=0;k<=n;k++){const t=k/n;if(!walkable({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}))return false}return true}
const grid=new Uint8Array(WCOL*HROW),pt=i=>({x:(i%WCOL)*STEP,y:Math.floor(i/WCOL)*STEP});let built=false;
function build(){if(built)return;for(let i=0;i<grid.length;i++){const p=pt(i);if(p.x>=72&&p.x<=828&&p.y>=700&&p.y<=1368&&walkable(p))grid[i]=1}built=true}
function closest(p,zone=null,used=[]){const z=zone||{x0:72,x1:828,y0:700,y1:1368};const good=q=>q.x>=z.x0&&q.x<=z.x1&&q.y>=z.y0&&q.y<=z.y1&&walkable(q)&&used.every(v=>dist(q,v)>=72-1e-6);if(good(p))return {x:p.x,y:p.y};let best=null,score=Infinity;for(let y=z.y0;y<=z.y1;y+=6)for(let x=z.x0;x<=z.x1;x+=6){let q={x,y},d=(x-p.x)**2+(y-p.y)**2;if(d<score&&good(q)){best=q;score=d}}return best}
function nodeNear(p){build();const cx=Math.round(p.x/STEP),cy=Math.round(p.y/STEP);let best=-1,score=Infinity;for(let r=0;r<8;r++){for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(x<0||x>=WCOL||y<0||y>=HROW)continue;let i=y*WCOL+x;if(!grid[i])continue;let q=pt(i),d=dist(p,q);if(d<score&&segment(p,q)){best=i;score=d}}if(best>=0)return best}return best}
function path(a,b){b=closest(b);if(!b||!walkable(a))return [];if(segment(a,b))return [b];const start=nodeNear(a),end=nodeNear(b);if(start<0||end<0)return [];const cost=new Float64Array(grid.length).fill(Infinity),prev=new Int32Array(grid.length).fill(-1),closed=new Uint8Array(grid.length),heap=[];cost[start]=0;
 function push(i,f){let k=heap.length;heap.push({i,f});while(k){const p=(k-1)>>1;if(heap[p].f<=f)break;heap[k]=heap[p];k=p}heap[k]={i,f}}
 function pop(){let out=heap[0],v=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let j=k*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=v.f)break;heap[k]=heap[j];k=j}heap[k]=v}return out}
 push(start,dist(pt(start),pt(end)));while(heap.length){let {i}=pop();if(closed[i])continue;closed[i]=1;if(i===end)break;let x=i%WCOL,y=Math.floor(i/WCOL),a0=pt(i);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;let nx=x+dx,ny=y+dy;if(nx<0||nx>=WCOL||ny<0||ny>=HROW)continue;let j=ny*WCOL+nx;if(!grid[j]||closed[j])continue;let b0=pt(j);if(!segment(a0,b0))continue;let c=cost[i]+STEP*Math.hypot(dx,dy);if(c<cost[j]){cost[j]=c;prev[j]=i;push(j,c+dist(b0,pt(end)))}}}
 if(!closed[end])return [];let raw=[b];for(let i=end;i!==-1;i=prev[i]){raw.push(pt(i));if(i===start)break}raw.reverse();let out=[],cur=a;for(let i=0;i<raw.length;){let j=raw.length-1;while(j>i&&!segment(cur,raw[j]))j--;if(!segment(cur,raw[j]))return [];if(dist(cur,raw[j])>.1)out.push(raw[j]);cur=raw[j];i=j+1}return out}
function force(u,x,y){const a={x:u.x,y:u.y},b={x:clamp(x,72,828),y:clamp(y,700,1368)};if(!walkable(a)){const p=closest(a);if(p)Object.assign(u,p);return 0}let n=Math.max(1,Math.ceil(dist(a,b)/3)),last=a;for(let k=1;k<=n;k++){const t=k/n,q={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};if(!walkable(q))break;last=q}u.x=last.x;u.y=last.y;return dist(a,last)}
function walk(u,x,y,amount){const goal={x:clamp(x,72,828),y:clamp(y,700,1368)};let cache=u._forestPath;if(!cache||dist(cache.goal,goal)>32||!cache.points.length){cache=u._forestPath={goal,points:path(u,goal)}}let p=cache.points[0];while(p&&dist(u,p)<5){cache.points.shift();p=cache.points[0]}if(!p)return null;const d=dist(u,p),n=Math.min(amount,d),x0=u.x,y0=u.y;force(u,u.x+(p.x-u.x)*n/d,u.y+(p.y-u.y)*n/d);if(dist({x:x0,y:y0},u)<.01){u._forestPath=null;return null}return {x:p.x,y:p.y,distance:dist({x:x0,y:y0},u)}}
const zone=team=>team===0?{x0:42,x1:304,y0:700,y1:1368}:{x0:596,x1:858,y0:700,y1:1368};
function remap(ids,positions,team=0){let out={},used=[];for(const id of ids){const p=closest(positions[id],zone(team),used);if(!p)return null;out[id]=p;used.push(p)}return out}
const formation=team=>DATA.formationExample[team===0?'allied':'enemy'];
const api={DATA,walkable,segment,path,force,walk,closest,remap,zone,formation};if(typeof module!=='undefined')module.exports=api;else g.WaterNav=api;
})(globalThis);