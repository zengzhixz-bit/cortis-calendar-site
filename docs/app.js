'use strict';
const $=id=>document.getElementById(id);
const sourceSite='https://cortis-2027-calendar.pages.dev/';
let dates={},thumbs={},rotations={};
let currentKey='01-01',imageRequest=0,thumbnailRequest=0;
let currentBlobURL=null,currentPhotoType='';
const thumbnailURLs=new Map();
const keyFromToday=()=>{const d=new Date();return String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getMonth()===1?Math.min(d.getDate(),28):d.getDate()).padStart(2,'0');};
const abortAfter=ms=>{const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),ms);return {signal:controller.signal,clear:()=>clearTimeout(timer)};};
async function json(file){const response=await fetch(file);if(!response.ok)throw new Error('日期清单暂时无法加载');return response.json();}
async function photoBlob(path,key,maxSide){
 const timeout=abortAfter(25000);
 try{
  const response=await fetch(new URL(path,sourceSite),{mode:'cors',credentials:'omit',signal:timeout.signal});
  if(!response.ok)throw new Error('图片来源暂时无法访问');
  const blob=await response.blob();
  const degrees=rotations[key]||0;
  if(!degrees&&!maxSide)return blob;
  const objectURL=URL.createObjectURL(blob);
  const image=new Image();
  try{
   await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error('图片无法显示'));image.src=objectURL;});
   const swap=degrees===90||degrees===270;
   const width=swap?image.naturalHeight:image.naturalWidth,height=swap?image.naturalWidth:image.naturalHeight;
   const scale=maxSide?Math.min(1,maxSide/Math.max(width,height)):1;
   const canvas=document.createElement('canvas');canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
   const ctx=canvas.getContext('2d');ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(degrees*Math.PI/180);
   ctx.drawImage(image,-image.naturalWidth*scale/2,-image.naturalHeight*scale/2,image.naturalWidth*scale,image.naturalHeight*scale);
   return await new Promise((resolve,reject)=>canvas.toBlob(result=>result?resolve(result):reject(new Error('图片处理失败')),'image/jpeg',.9));
  }finally{URL.revokeObjectURL(objectURL);}
 }finally{timeout.clear();}
}
async function showDay(key){
 if(!dates[key])return;
 const request=++imageRequest;
 $('random').disabled=true;$('save').disabled=true;$('photo-area').setAttribute('aria-busy','true');$('error').textContent='';$('retry').hidden=true;
 if($('photo').hidden)$('placeholder').hidden=false;
 let pendingURL;
 try{
  const blob=await photoBlob(dates[key],key);
  if(request!==imageRequest)return;
  pendingURL=URL.createObjectURL(blob);
  const previousURL=currentBlobURL;
  // Wait until the new image is decoded before retiring the old object URL.
  const decoded=new Image();decoded.src=pendingURL;await decoded.decode();
  if(request!==imageRequest)return;
  $('photo').src=pendingURL;$('photo').alt='CORTIS · 2027-'+key;$('photo').hidden=false;$('placeholder').hidden=true;
  currentBlobURL=pendingURL;pendingURL=null;currentPhotoType=blob.type;currentKey=key;selectedKey=key;
  if(previousURL)URL.revokeObjectURL(previousURL);
  $('date-label').textContent='2027 / '+key.replace('-',' / ');
  history.replaceState(null,'','#date='+key);
 }catch(error){
  if(request!==imageRequest)return;
  $('placeholder').hidden=true;$('error').textContent='图片暂时没有加载成功，请稍后重试。';$('retry').hidden=false;$('retry').dataset.key=key;
 }finally{
  if(pendingURL)URL.revokeObjectURL(pendingURL);
  if(request===imageRequest){$('random').disabled=false;$('save').disabled=!currentBlobURL;$('photo-area').setAttribute('aria-busy','false');}
 }
}
async function loadMonth(month){
 const request=++thumbnailRequest;
 const keys=Object.keys(thumbs).filter(key=>key.startsWith(String(month).padStart(2,'0')+'-')).sort();
 let index=0;
 async function worker(){
  while(index<keys.length&&request===thumbnailRequest){
   const key=keys[index++];
   try{
    let url=thumbnailURLs.get(key);
    if(!url){url=URL.createObjectURL(await photoBlob(thumbs[key],key,180));thumbnailURLs.set(key,url);}
    if(request!==thumbnailRequest)continue;
    updateCalendar({calendarMonth:month,thumbnails:[{key,image:url}]});
   }catch(error){/* Keep the date cell usable when a thumbnail is unavailable. */}
  }
 }
 await Promise.all([worker(),worker(),worker(),worker()]);
}
const send=value=>{if(value.action==='date')return showDay(value.key);if(value.action==='month')return loadMonth(value.month);};
$('calendar').onclick=()=>showCalendar();
$('random').onclick=()=>{const choices=Object.keys(dates).filter(key=>key!==currentKey);if(choices.length)showDay(choices[Math.floor(Math.random()*choices.length)]);};
$('save').onclick=()=>{
 if(!currentBlobURL)return;
 const extension=currentPhotoType==='image/jpeg'?'jpg':'webp';
 const link=document.createElement('a');
 link.href=currentBlobURL;
 link.download='CORTIS-2027-'+currentKey+'.'+extension;
 document.body.append(link);
 link.click();
 link.remove();
};
$('retry').onclick=()=>showDay($('retry').dataset.key||currentKey);
$('picker').addEventListener('click',event=>{if(event.target===$('picker')){const r=$('picker').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)$('picker').close();}});
document.addEventListener('keydown',event=>{
 if($('picker').open&&(event.key==='ArrowLeft'||event.key==='ArrowRight')){event.preventDefault();renderCalendar(pickerMonth+(event.key==='ArrowLeft'?-1:1));}
});
async function start(){
 $('calendar').disabled=true;$('random').disabled=true;
 try{
  [dates,thumbs,rotations]=await Promise.all([json('dates.json'),json('thumbnails.json'),json('photo-orientations.json')]);
  if(Object.keys(dates).length!==365)throw new Error('日期清单不完整');
  const linked=/^#date=(\d{2}-\d{2})$/.exec(location.hash);
  const chosen=linked&&dates[linked[1]]?linked[1]:keyFromToday();
  $('calendar').disabled=false;await showDay(chosen);
 }catch(error){$('placeholder').hidden=true;$('error').textContent='页面暂时无法加载，请刷新后重试。';}
}
// Execute after calendar-picker.js has initialized its state.
window.addEventListener('DOMContentLoaded',start);
