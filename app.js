const $=id=>document.getElementById(id)
function setupGearStudy(){
 const choices=document.querySelectorAll('#mouse [data-teeth]')
 const motor=$('motor'),pinion=20,wheelDiameter=0.025
 let driven=70
 const formatRpm=n=>Math.round(n).toLocaleString('en-US')+' rpm'
 function showSpeeds(){
  const reduction=driven/pinion
  const wheelRpm=motor.valueAsNumber/reduction
  $('rpm').value=formatRpm(motor.valueAsNumber)
  $('ratio').textContent=reduction.toFixed(2)+':1'
  $('wheel').textContent=formatRpm(wheelRpm)
  $('linear').textContent=(Math.PI*wheelDiameter*wheelRpm/60).toFixed(2)+' m/s'
 }
 function selectPair(button){
  driven=Number(button.dataset.teeth)
  for(const choice of choices)choice.setAttribute('aria-pressed',choice===button)
  // Track one tooth as it returns to mesh once per pinion revolution.
  const met=new Set()
  for(let tooth=0;!met.has(tooth);tooth=(tooth+pinion)%driven)met.add(tooth)
  let highlighted='',other=''
  for(let i=0;i<driven;i++){
   const angle=2*Math.PI*i/driven
   const point=r=>[(Math.sin(angle)*r).toFixed(2),(-Math.cos(angle)*r).toFixed(2)].join(' ')
   const tick='M'+point(79)+'L'+point(96)
   if(met.has(i))highlighted+=tick
   else other+=tick
  }
  $('met-teeth').setAttribute('d',highlighted)
  $('other-teeth').setAttribute('d',other)
  $('contacts').textContent=met.size+' of '+driven+' teeth'
  $('contact-note').textContent=driven===70
   ?'One pinion tooth meets seven teeth before the pattern repeats.'
   :'Since 20 and 71 have no common factor above 1, one pinion tooth meets all 71.'
  showSpeeds()
 }
 for(const button of choices)button.addEventListener('click',()=>selectPair(button))
 motor.addEventListener('input',showSpeeds)
 selectPair(choices[0])
}
setupGearStudy()
const projects=[
 ['MicroMouse','Robotics · Mechanisms'],
 ['Robotic hand','Robotics · Research','Smart Manufacturing and Robotics Lab · Robotics Integration Researcher · Oct 2026 – Present','I modeled five fingers in SolidWorks and printed components for assembly. I’m exploring servo-driven cable actuation, with Unity-based VR control planned.'],
 ['Rover gearbox support','Mechanisms','NASA HERC · Drivetrain Engineer · Aug 2025 – May 2026','A drivetrain support failed at about 40% of predicted torque. I evaluated revised supports under shock loading in ANSYS Mechanical and calculated a safety factor of 2.3. I also produced drawings for six machined components.','rover-f0bfeeb30e'],
 ['Assistive navigation glove','Robotics · Research','CURO · Mechanical Design Lead · Feb – May 2026','Five users tried each motor layout three times. Moving the vibration motors from 15 to 30 mm apart reduced wrong or uncertain responses from 10/15 to 2/15. Soldered wires reinforced with heat shrink survived 15+ cycles without detachment.','glove-small-67d8d6d3c4'],
 ['Planetary gearbox','Mechanisms','Personal CAD study · Fusion 360','With the 80-tooth ring fixed, each six turns of the 16-tooth sun gear rotates the carrier once. The 32-tooth planets spin as their centers orbit the sun.'],
 ['Autonomous driving perception','Research','CAMI Lab · Perception Systems Researcher · Dec 2025 – May 2026','I reviewed over 1,200 driving scenarios for vision-language model errors and expanded Python and C++ diagnostics across 80+ scenarios to flag omitted object categories.','perception-d7c36642e8']
]
const featured={
 'MicroMouse':'mouse',
 'Planetary gearbox':'gearbox',
 'Robotic hand':'bionic',
 'Assistive navigation glove':'glove'
}
function show(filter){
 $('computational').hidden=!['All','MATLAB'].includes(filter)
 $('sidebuilds').hidden=filter==='MATLAB'
 for(const button of document.querySelectorAll('#work .filters button')){
  button.setAttribute('aria-pressed',button.textContent===filter)
 }
 $('list').innerHTML=projects.filter(p=>filter==='All'||p[1].includes(filter)).map(([name,tags,role,body,image])=>{
  const id=featured[name]
  if(id)return `<a class="more" href="#${id}">${name==='Robotic hand'?'Bionic hand':name} ↗</a>`
  return `<details><summary>${name}</summary><small>${role}</small><p>${body}</p>${image?'<img loading="lazy" src="assets/'+image+'.webp" alt="'+name+'">':''}</details>`
 }).join('')
}
show('All')
const filters=document.querySelectorAll('#work .filters button')
filters.forEach(b=>b.onclick=()=>show(b.textContent))
