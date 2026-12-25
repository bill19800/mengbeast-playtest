/* Character material lighting, evaluated once per sprite at runtime.
   Original transparent source art is never overwritten; alpha is preserved. */
(function(g){
'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
function forestID(name){
 if(name.startsWith('mage-')||name==='25')return 25;
 if(name.startsWith('root-')||name==='26')return 26;
 if(name.startsWith('bark-'))return 29;
 if(name.startsWith('leaf-'))return 28;
 if(name.startsWith('support-'))return 30;
 if(/^(27|28|29|30)$/.test(name))return Number(name);
 return null
}
function gradePixels(data,w,h,id){
 const foliage=[25,26,28,29].includes(id),flower=id===27||id===30;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,alpha=data[i+3];if(!alpha)continue;
  const r=data[i],gg=data[i+1],b=data[i+2],l=.2126*r+.7152*gg+.0722*b;
  // Preserve near-white eyes and light fur, and keep soft transparent edges intact.
  const sat=Math.max(r,gg,b)-Math.min(r,gg,b),amount=clamp(alpha/220)*(.42+.58*clamp(sat/45));
  const chroma=1.18+(.08*clamp(sat/115));
  const shadow=clamp((178-l)/108),mid=clamp(1-Math.abs(l-163)/110),high=clamp((l-177)/74);
  const tone=(l-150)*.098 - 4*shadow+2*high;
  let R=l+(r-l)*chroma+tone+high*3-shadow*4,
      G=l+(gg-l)*chroma+tone+high*2+shadow*2,
      B=l+(b-l)*chroma+tone-high*3+shadow*4;
  // Olive and gold leaf layers: richer soft moss greens in shadows without
  // turning peach wood, pale skin, or cream highlights green.
  if(foliage){
    const leaf=clamp((gg-b-20)/54)*clamp((gg-.77*r+5)/37);
    R-=leaf*(8+9*shadow);G+=leaf*(5+10*mid);B+=leaf*(shadow*9-4*high);
    const bark=clamp((r-gg-16)/38)*clamp((gg-b-10)/40)*(1-leaf);
    R+=bark*5*mid;G-=bark*4*shadow;B+=bark*3*shadow;
  }
  if(flower){
    const petal=clamp((r-gg-12)/63)*clamp((r-b-8)/50);
    R+=petal*(4+7*mid);G-=petal*(3+8*shadow);B+=petal*(5*shadow-4*high);
    // Flower centres still golden, shaded petals become coral and rose.
  }
  // Slight cool depth at the foot and warm light at the crown, tuned to the
  // original paper-paint style. Details/ outlines remain those of the source.
  const top=clamp(1-y/h),ground=1-top;
  R+=3*top-2*ground;G+=2*top+1*ground;B-=3*top;B+=3*ground;
  data[i]=Math.round(clamp(mix(r,R,amount),0,255));
  data[i+1]=Math.round(clamp(mix(gg,G,amount),0,255));
  data[i+2]=Math.round(clamp(mix(b,B,amount),0,255));
 }
 return data
}
function grade(img,name){
 const id=forestID(name);if(id===null)return img;
 try{
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
  const raster=ctx.getImageData(0,0,c.width,c.height);gradePixels(raster.data,c.width,c.height,id);ctx.putImageData(raster,0,0);
  return c
 }catch(err){return img}
}
g.CharacterTone={grade,gradePixels,forestID};
})(globalThis);
