// MATLAB course models adapted for a static page. Internal units: K, kPa, kJ/kg, km.
(() => {
  // Sampled air data (Table A-17), as used in turbineStudy.m.
  const air = [ // T, h, relative pressure
    [290,290.16,1.2311],
    [300,300.19,1.386],
    [350,350.49,2.379],
    [400,400.98,3.806],
    [450,451.8,5.775],
    [500,503.02,8.411],
    [550,555.74,11.86],
    [570,575.59,13.5],
    [580,586.04,14.38],
    [600,607.02,16.28],
    [650,659.84,21.86],
    [700,713.27,28.8],
    [750,767.29,37.35],
    [800,821.95,47.75],
    [840,866.08,57.6],
    [860,888.27,63.09],
    [900,932.93,75.29],
    [1000,1046.04,114],
    [1100,1161.07,167.1],
    [1200,1277.79,238],
    [1300,1395.97,330.9],
    [1400,1515.42,450.5],
    [1500,1635.97,601.9],
    [1600,1757.57,791.2],
    [1700,1880.1,1025],
    [1750,1941.6,1161],
    [1800,2003.3,1310]
  ]
  function lookup(x, from, to) {
    const i = air.findIndex(row => row[from] >= x)
    if (i < 0 || x < air[0][from]) throw new RangeError('Air property outside tabulated range')
    if (i === 0) return air[0][to]
    const left = air[i-1], right = air[i]
    return left[to] + (right[to]-left[to]) * (x-left[from]) / (right[from]-left[from])
  }

  function turbine(ratio) {
    const h1 = lookup(293.15,0,1)
    const h2s = lookup(ratio*lookup(293.15,0,2),2,1)
    const target = lookup(1500,0,1)
    const heat = target - h2s
    const exhaust = h3 => lookup(lookup(h3,1,2)/ratio,2,1)
    const h4 = exhaust(target)
    const idealNet = target - h4 - (h2s - h1)
    return Array.from({length:51}, (_, i) => {
      const efficiency = 50+i
      const work = (h2s-h1)/(efficiency/100)
      const h2 = h1 + work
      const h3 = h2 + heat
      return { efficiency, outlet:lookup(h2,1,0),
        heatSaved:100*(h2-h2s)/heat, netLost:100*(h2-h2s)/idealNet,
        atTemp:100*(target-h4-work)/(target-h2),
        atHeat:100*(h3-exhaust(h3)-work)/heat }
    })
  }

  function parcel(surface, humidity) {
    const saturation = t => 3.536*Math.exp((2450/0.4615)*(1/300-1/t))
    const mixing = (pv,p) => 0.622*pv/(p-pv)
    const vapor = saturation(surface)*(humidity/100)
    const water = mixing(vapor,100)
    const profile = []
    let cloud = null, threshold = null, peak = 0
    for (let i=0; i<=1500; i++) {
      const z = i/100
      const p = 100*Math.exp(-z/8.5)
      const t = surface*Math.pow(p/100,2/7)
      const sat = saturation(t)
      const liquid = 1000*Math.max(0,water-mixing(sat,p))*p/(0.287*t)
      if (cloud === null && (humidity===100 || vapor*(p/100) >= sat)) cloud=z
      if (threshold === null && liquid>=10) threshold=z
      peak = Math.max(peak,liquid)
      profile.push([z,liquid])
    }
    return {profile, cloud, threshold, peak}
  }

  // Plot in CSS pixels so labels stay readable on small screens.
  const root = document.getElementById('computational')
  const byId = id => document.getElementById(id)
  const number = id => byId(id).valueAsNumber
  const write = (id, value) => { byId(id).textContent=value }
  const warm = '#ff905e', cool = '#7ad8eb'
  function chart(id, xTicks, yTicks, axis) {
    const svg = byId(id), w = Math.max(180,svg.clientWidth), h = svg.clientHeight
    const left=30, right=w-16, top=14, bottom=h-50
    const scale=(ticks,a,b)=>v=>a+(b-a)*(v-ticks[0])/(ticks[ticks.length-1]-ticks[0])
    const x=scale(xTicks,left,right), y=scale(yTicks,bottom,top)
    svg.setAttribute('viewBox', '0 0 '+w+' '+h)
    svg.replaceChildren()
    function add(tag,attrs,value='') {
      const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
      for(const [name,attr] of Object.entries(attrs)) node.setAttribute(name,attr)
      node.textContent=value
      svg.append(node)
    }
    function line(x1,y1,x2,y2,stroke,dash='none') {
      add('line',{x1,y1,x2,y2,stroke,'stroke-dasharray':dash})
    }
    const label=(x,y,value,anchor='middle')=>add('text',{x,y,'text-anchor':anchor},value)
    for (const tick of yTicks) {
      line(left,y(tick),right,y(tick),'#35404e')
      label(left-9,y(tick)+4,tick,'end')
    }
    for (const tick of xTicks) label(x(tick),bottom+19,tick)
    label((left+right)/2,h-4,axis)
    function curve(points,color,dashed=false,fill=false) {
      const d='M'+points.map(([a,b])=>x(a).toFixed(2)+','+y(b).toFixed(2)).join(' L')
      if (fill) add('path',{d:d+' L'+right+','+bottom+' L'+left+','+bottom+' Z',fill:color,opacity:0.09})
      add('path',{d,stroke:color,'stroke-width':2.6,fill:'none','stroke-linejoin':'round','stroke-dasharray':dashed?'6 4':'none'})
    }
    function dot(a,b,color) {
      add('circle',{cx:x(a),cy:y(b),r:4.6,fill:color,stroke:'#12161c','stroke-width':1.8})
    }
    const guide=a=>line(x(a),top,x(a),bottom,'#9caaba','3 4')
    const rule=b=>line(left,y(b),right,y(b),cool,'6 4')
    return {curve,dot,guide,rule}
  }
  function cyclePanel() {
    const ratio=number('pressure'), efficiency=number('compressor')
    const rows=turbine(ratio), at=rows[efficiency-50]
    write('pressure-value',ratio+':1')
    write('compressor-value',efficiency+'%')
    write('fixed-temp',at.atTemp.toFixed(2)+'%')
    write('fixed-heat',at.atHeat.toFixed(2)+'%')
    write('exit-temp',Math.round(at.outlet)+' K')
    write('cycle-reading',efficiency===100
      ? 'At 100% compressor efficiency, the two cycles have the same heat input and net work.'
      : 'At 1,500 K, heat input falls '+at.heatSaved.toFixed(1)+'% but net work falls '+at.netLost.toFixed(1)+'% compared with an ideal compressor.')
    const plot=chart('cycle-plot',[50,60,70,80,90,100],[20,25,30,35,40,45,50],'Compressor efficiency (%)')
    plot.guide(efficiency)
    plot.curve(rows.map(r=>[r.efficiency,r.atTemp]),warm)
    plot.curve(rows.map(r=>[r.efficiency,r.atHeat]),cool,true)
    plot.dot(efficiency,at.atHeat,cool)
    plot.dot(efficiency,at.atTemp,warm)
  }
  function parcelPanel() {
    const temp=number('surface-temp'), humidity=number('humidity')
    const {profile,cloud,threshold,peak}=parcel(temp,humidity)
    const height=z=>z===null?'Not reached':z.toFixed(2)+' km'
    write('surface-value',temp+' K')
    write('humidity-value',humidity+'%')
    write('cloud-height',height(cloud))
    write('rain-height',height(threshold))
    write('peak-water',peak.toFixed(1)+' g/m³')
    write('cloud-reading',threshold===null
      ? 'The parcel forms a cloud but stays below the assumed rain threshold throughout the 15 km ascent.'
      : 'The parcel reaches the assumed rain threshold '+Math.round((threshold-cloud)*1000).toLocaleString('en-US')+' m above cloud base.')
    const plot=chart('parcel-plot',[0,3,6,9,12,15],[0,5,10,15,20,25,30],'Altitude (km)')
    plot.curve(profile,warm,false,true)
    plot.rule(10)
    if(cloud!==null){ plot.guide(cloud); plot.dot(cloud,0,warm) }
    if(threshold!==null) plot.dot(threshold,10,cool)
  }
  const panels = {'gas-turbine':cyclePanel, 'cloud-base':parcelPanel}
  const switches=root.querySelectorAll('.study-switch button')
  let selected='gas-turbine'
  function select(id) {
    selected=id
    for(const b of switches) {
      const key=b.getAttribute('aria-controls')
      b.setAttribute('aria-pressed',key===id)
      byId(key).hidden=key!==id
    }
    panels[id]()
  }
  for(const button of switches){
    button.onclick=()=>{
      const id=button.getAttribute('aria-controls')
      select(id)
      history.replaceState(null,'','#'+id)
    }
  }
  for (const [id,draw] of Object.entries(panels)){
    const panel=byId(id), inputs=panel.querySelectorAll('input')
    for (const field of inputs) field.addEventListener('input',draw)
    panel.querySelector('.restore').onclick=()=>{
      for(const field of inputs) field.value=field.defaultValue
      draw()
    }
  }
  function route(){
    const name=location.hash.slice(1)
    if(Object.hasOwn(panels,name) || name==='computational'){
      if(root.hidden) show('All')
      select(name==='computational'?'gas-turbine':name)
      requestAnimationFrame(()=>root.scrollIntoView())
    }else select(selected)
  }
  if (window.ResizeObserver) {
    const watch=new ResizeObserver(()=>{ if(!root.hidden) panels[selected]() })
    for(const el of root.querySelectorAll('svg')) watch.observe(el)
  } else addEventListener('resize',()=>panels[selected]())
  addEventListener('hashchange',route)
  route()
})()
