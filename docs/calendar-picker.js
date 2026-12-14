/* The original calendar uses Monday-first columns, month tabs and daily photos.
   These controls adapt that interaction to a dialog in the local Mac app. */
const monthNames=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
let pickerMonth=0;
let selectedKey='01-01';
const keyFor=(month,day)=>String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');
function lunarLabel(month,day){
 const offset=Math.round((Date.UTC(2027,month,day)-Date.UTC(2027,0,1))/864e5);
 // Same lunar-month offsets as the reference calendar.
 const starts=[-23,7,36,66,96,125,155,184,213,243,272,301,331,361];
 const index=starts.findLastIndex(value=>value<=offset);
 const lunarDay=offset-starts[index]+1;
 return lunarDay===1?'1/'+(index===1?12:index-1):String(lunarDay);
}
function renderCalendar(month){
 pickerMonth=(month+12)%12;
 $('heading').textContent=monthNames[pickerMonth]+' 2027';
 $('months').replaceChildren();
 monthNames.forEach((name,index)=>{
  const tab=document.createElement('button');tab.textContent=name.slice(0,3);
  tab.classList.toggle('active',index===pickerMonth);tab.setAttribute('aria-label',name+' 2027');
  tab.onclick=()=>renderCalendar(index);$('months').append(tab);
 });
 const grid=$('day-grid');grid.replaceChildren();
 const days=new Date(2027,pickerMonth+1,0).getDate();
 const mondayOffset=(new Date(2027,pickerMonth,1).getDay()+6)%7;
 for(let index=0;index<mondayOffset;index++){const blank=document.createElement('span');blank.setAttribute('aria-hidden','true');grid.append(blank);}
 for(let day=1;day<=days;day++){
  const key=keyFor(pickerMonth,day);
  const button=document.createElement('button');button.className='day';button.dataset.key=key;
  button.setAttribute('aria-pressed',String(key===selectedKey));button.setAttribute('aria-label','2027-'+key);
  const card=document.createElement('span');card.className='card';
  const img=document.createElement('img');img.alt='';card.append(img);
  const label=document.createElement('span');label.className='label';label.textContent=String(day).padStart(2,'0');
  const lunar=document.createElement('small');lunar.className='lunar';lunar.textContent=lunarLabel(pickerMonth,day);label.append(lunar);
  button.append(card,label);
  button.onclick=()=>{$('picker').close();send({action:'date',key});};
  grid.append(button);
 }
 send({action:'month',month:pickerMonth+1});
}
function showCalendar(){
 renderCalendar(Number(selectedKey.slice(0,2))-1);
 $('picker').showModal();
}
function updateCalendar(value){
 if(value.key)selectedKey=value.key;
 if(value.calendarMonth!==pickerMonth+1||!value.thumbnails)return;
 for(const entry of value.thumbnails){
  const img=document.querySelector('#day-grid [data-key="'+entry.key+'"] img');
  if(!img||!entry.image)continue;
  img.onload=()=>img.classList.add('ready');img.src=entry.image;
 }
}
$('prev-month').onclick=()=>renderCalendar(pickerMonth-1);
$('next-month').onclick=()=>renderCalendar(pickerMonth+1);
$('cancel').onclick=()=>$('picker').close();
