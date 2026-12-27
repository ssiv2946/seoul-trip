// 서울 여행 • 가을 소리
const sat = v => Math.max(0, Math.min(1, v))
const roll = (a,b) => a + Math.random()*(b-a)
const path = key => new URL('./s/'+key+'.mp3', import.meta.url).href
const channels = ['', 'moon', 'alley', 'neon']
const id = k => document.getElementById(k)

export function autumn(cfg, keep, read) {
  let A, master, music, fx, air, exterior, motor, wall, hood, room, tunnel, duckMusic, duckAmb, duckCar
  let busy = false, sleeping = true, state, time = 0, cycle = 0, count = 0, bytes = 0
  let speech, announcement, duckEnd = 0, pageAway = false
  const active = new Map(), failed = new Set(), buffers = new Map(), loading = new Map(), jobs = []
  const history = {}, limits = {}, loops = new Map(), shots = new Set()
  const values = {all:85, music:66, amb:80, fx:86}
  const enabled = k => k === 'all' ? cfg.snd : cfg[k+'On'] !== false
  const volume = k => enabled(k) ? sat(cfg[k+'Vol']/100)**1.45 : 0
  const stop = () => window.__stop || document.hidden || pageAway || !cfg.snd || !volume('all')
  const smooth = (p,v,d=.06) => {
    if (p && Number.isFinite(v) && p._to !== v) {
      p.setTargetAtTime(v,A.currentTime,d)
      p._to = v
    }
  }
  function settings(){
    if(!A)return
    smooth(master.gain,volume('all'),.025)
    smooth(music.gain,volume('music'))
    smooth(fx.gain,volume('fx'))
    smooth(air.gain,volume('amb'))
    if (!volume('fx') || stop()) cancelSay()
    suspend()
  }
  for (const [k,initial] of Object.entries(values)) {
    const box=id(k==='all'?'snd':k+'On'), range=id(k+'Vol')
    if (!Number.isFinite(cfg[range.id])) cfg[range.id]=initial
    range.value=cfg[range.id]
    box.checked=enabled(k)
    const save=()=>{
      cfg[range.id]=+range.value
      if(k!=='all')cfg[box.id]=box.checked
      keep()
      if (!A) unlock()
      settings()
    }
    range.oninput=box.onchange=save
  }
  function gain(out,v=1){
    const g=A.createGain()
    g.gain.value=v
    g.connect(out)
    return g
  }
  function low(out){
    const f=A.createBiquadFilter()
    f.frequency.value=18000
    f.Q.value=-.7
    f.connect(out)
    return f
  }
  function reverb(d,echo){
    const c=A.createConvolver(), b=A.createBuffer(2,Math.ceil(A.sampleRate*d),A.sampleRate)
    for(let ch=0;ch<2;ch++){
      const a=b.getChannelData(ch)
      let prev=0
      for(let i=Math.floor(.016*A.sampleRate);i<a.length;i++){
        prev=.71*prev+roll(-.29,.29)
        a[i]=prev*Math.exp(-6.8*i/a.length)
      }
      for(const [n,t] of echo.entries()) a[Math.floor(A.sampleRate*(t+ch*.0027))]+=1.8/(1+n*.5)
    }
    c.buffer=b
    c.connect(master)
    const send=gain(c,0)
    fx.connect(send)
    air.connect(send)
    return send
  }
  function graph(){
    const limit=A.createDynamicsCompressor()
    limit.threshold.value=-13
    limit.ratio.value=5
    limit.attack.value=.006
    limit.release.value=.23
    limit.knee.value=12
    const soft=A.createWaveShaper()
    soft.curve=Float32Array.from({length:4097},(_,i)=>.58*Math.tanh((i/2048-1)/.58))
    limit.connect(soft).connect(A.destination)
    master=gain(limit,0)
    music=gain(master,volume('music'))
    fx=gain(master,volume('fx'))
    air=gain(master,volume('amb'))
    duckMusic=gain(music)
    duckAmb=gain(air)
    duckCar=gain(fx)
    wall=low(duckAmb)
    hood=low(duckCar)
    exterior=gain(wall)
    motor=gain(hood)
    room=reverb(.89,[.023,.039,.057,.091])
    tunnel=reverb(1.78,[.042,.088,.122,.19,.235])
    deck=new Audio()
    deck.preload='none'
    deck.playsInline=true
    fader=gain(duckMusic,0)
    A.createMediaElementSource(deck).connect(fader)
    deck.onerror=()=>{if(song)failed.add(song)}
    settings()
  }
  function suspend(){
    if (!A) return
    const paused=!!stop()
    if (sleeping===paused)return
    sleeping=paused
    if(paused){
      deck.pause()
      A.suspend().catch(()=>{})
      if(window.__stop || !cfg.snd)cancelSay()
      else if(speech)window.speechSynthesis?.pause()
    }else{
      A.resume().catch(()=>{})
      if(song && volume('music')) play()
      if(speech)window.speechSynthesis?.resume()
      pump()
    }
  }
  function unlock(){
    if(stop())return
    try {
      if(!A){
        const Context=window.AudioContext||window.webkitAudioContext
        try{A=new Context({sampleRate:44100})}catch{A=new Context()}
        graph()
        setInterval(tick,80)
        tick()
      }else if(A.state!=='running'){
        A.resume().catch(()=>{})
      }
      if(deck.paused && !deck.ended && song && volume('music') && !failed.has(song))play()
    } catch {}
  }
  for(const event of ['pointerdown','keydown','touchend','click'])document.addEventListener(event,unlock,true)
  document.addEventListener('click',e=>{
    if(e.target.closest?.('button,[role="button"]')) fxEvent('ui')
  },true)
  document.addEventListener('visibilitychange',suspend)
  window.addEventListener('pagehide',()=>{pageAway=true;suspend()})
  window.addEventListener('pageshow',()=>{pageAway=false;suspend()})

  // One in-flight decode. The cache includes only short mono sounds.
  async function pump(){
    if (sleeping || busy || !jobs.length)return
    busy=true
    const [key,done]=jobs.shift()
    let buffer
    const ctrl=new AbortController()
    const alarm=setTimeout(()=>ctrl.abort(),7000)
    try{
      const r=await fetch(path(key),{signal:ctrl.signal})
      if(!r.ok)throw Error()
      const bytesIn=await r.arrayBuffer()
      buffer=await new Promise((yes,no)=>A.decodeAudioData(bytesIn,yes,no))
      const size=buffer.length*buffer.numberOfChannels*4
      while(bytes+size>47000000 && buffers.size){
        const old=Array.from(buffers.keys()).find(k=>!active.has(k))
        if(old===undefined)throw Error('PCM cache busy')
        const b=buffers.get(old)
        buffers.delete(old)
        bytes-=b.length*b.numberOfChannels*4
      }
      buffers.set(key,buffer)
      bytes+=size
    }catch{failed.add(key)}
    clearTimeout(alarm)
    loading.delete(key)
    done(buffer)
    busy=false
    setTimeout(pump,12)
  }
  function need(k,urgent=false){
    if(!loading.has(k)){
      const p=new Promise(resolve=>urgent?jobs.unshift([k,resolve]):jobs.push([k,resolve]))
      loading.set(k,p)
      pump()
    }
    return loading.get(k)
  }
  function variant(k,n){
    const old=history[k]
    history[k]=old==null?Math.floor(roll(0,n)):(old+1+Math.floor(roll(0,n-1)))%n
    return k+history[k]
  }
  function allow(k,interval){
    if(limits[k]>A.currentTime)return false
    limits[k]=A.currentTime+interval
    return true
  }
  function point(p,x,z,y=0){
    const c=Math.cos(state.yaw),s=Math.sin(state.yaw)
    const l=x*c-z*s, back=x*s+z*c
    if(!p.positionX){p.setPosition(l,y,back);return}
    smooth(p.positionX,l,.032)
    smooth(p.positionZ,back,.032)
    smooth(p.positionY,y,.032)
  }
  function spatial(out,x,z,y){
    const p=A.createPanner()
    p.panningModel='equalpower'
    p.distanceModel='inverse'
    p.refDistance=3.4
    p.rolloffFactor=.86
    p.connect(out)
    point(p,x,z,y)
    return p
  }
  function voice(key,out,level,rate,pan,xyz,loop=false,delay=0){
    const b=buffers.get(key)
    if(!b || count>=32)return
    const s=A.createBufferSource(),g=gain(out,loop?0:level)
    let p
    if(xyz)p=spatial(g,...xyz)
    else if(pan && A.createStereoPanner){
      p=A.createStereoPanner()
      p.pan.value=pan
      p.connect(g)
    }
    s.buffer=b
    s.playbackRate.value=rate
    s.loop=loop

    s.connect(p||g)
    active.set(key,(active.get(key)||0)+1)
    count++
    const v={s,g,p,key}
    s.onended=()=>{
      s.disconnect()
      g.disconnect()
      p?.disconnect()
      shots.delete(v)
      if(active.get(key)>1)active.set(key,active.get(key)-1)
      else active.delete(key)
      count--
    }
    s.start(A.currentTime+delay,loop?roll(0,b.duration*.85):0)
    return v
  }
  function shot(k,level,rate=1,pan=0,delay=0,xyz=null,out=fx){
    if(!A || stop() || failed.has(k) || !volume((out===exterior||out===duckAmb)?'amb':'fx'))return
    const at=A.currentTime+delay
    const late=k==='say'||k==='air'||k==='start'||k==='win'?1.5:.48
    function fire(){
      if(sleeping || stop() || A.currentTime>at+late || shots.size>=12)return
      const v=voice(k,out,level,rate,pan,xyz,false,Math.max(0,at-A.currentTime))
      if(v)shots.add(v)
    }
    if(buffers.has(k))fire()
    else need(k,true).then(fire)
  }
  function bed(slot,key,out,level,rate=1,tau=.62,xyz=null,pan=0){
    if(!(level>.003) || failed.has(key) || !volume((out===exterior||out===duckAmb)?'amb':'fx'))return
    let v=loops.get(slot)
    if(v && v.key!==key){release(slot,v,.05);v=null}
    if(!v){
      if(!buffers.has(key)){need(key);return}
      if(loops.size>=21)return
      v=voice(key,out,0,rate,pan,xyz,true)
      if(!v)return
      loops.set(slot,v)
    }
    v.mark=cycle
    v.tau=tau
    v.expire=0
    if((out===exterior||out===duckAmb)&&!xyz&&key!=='trrun9'&&key!=='tracks'){
      if(!v.wander||time>=v.wander){
        v.wander=time+roll(2,6)
        v.color=roll(.955,1.044)
        v.distance=roll(.78,1.17)
      }
      level*=v.distance
      rate*=v.color
    }
    smooth(v.g.gain,level,tau)
    smooth(v.s.playbackRate,rate,v.wander?1.68:.1)
    if(xyz)point(v.p,...xyz)
  }
  function release(slot,v,d){
    smooth(v.g.gain,0,d)
    v.s.stop(time+5*d)
    loops.delete(slot)
  }
  function trim(){
    for(const [slot,v] of loops)if(v.mark!==cycle){
      if(!v.expire){
        smooth(v.g.gain,0,v.tau)
        v.expire=time+v.tau*5
      }else if(time>v.expire)release(slot,v,.01)
    }
  }

  // Streaming player. Fade before changing source. Radio keys jump to four sections.
  let deck,fader,song='',changed=0,transition=0,seek=-1,wait=0,focus='',since=0
  const play=()=>deck.play()?.catch(()=>{})
  function radio(section=0){
    seek=section
    // The next mixer tick fades the previous station out.
  }
  function score(theme){
    const {intro,car,course}=state
    const station=car?channels[cfg.rad]:''
    const pick=intro?'intro':station||(!car?theme:'')
    if(pick!==focus){focus=pick;since=time}
    let next=pick
    const walk=!intro && !car
    if(!volume('music')){if(!deck.paused)deck.pause();return}
    if(song && failed.has(song)){deck.pause();song=''}
    if(walk && song==='intro' && course<0 && time-changed<14)next=song
    if(walk && state.sub?.rm==null && course<0 && !channels.includes(song) && song!=='intro' && song!==pick && time-since<4)next=song
    if(walk && song===pick && (deck.ended || (deck.duration-deck.currentTime<3))){
      if(!transition)wait=time+roll(41,86)
      next=''
    }
    if(walk && time<wait && !song)next=''
    if(next===song && seek<0){
      transition=0
      if(song){
        if(deck.paused&&!deck.ended&&allow('retry',2))play()
        smooth(fader.gain,station ? .84:intro ? .85:.69,.95)
      }
      return
    }
    if(song){
      const fast=car||channels.includes(song)
      smooth(fader.gain,0,fast ? .095:.53)
      if(!transition)transition=time+(fast ? .4:2.6)
      if(time<transition)return
      deck.pause()
    }
    song=''
    transition=0
    if(next && !failed.has(next)){
      song=next
      changed=time
      deck.loop=!!(station||intro)
      const part=station?Math.max(0,seek):0
      deck.onloadedmetadata=()=>{if(part && isFinite(deck.duration))deck.currentTime=part*deck.duration/4}
      deck.src=path(song)
      play()
      smooth(fader.gain,station ? .84:intro ? .85:.69,station ? .33:.94)
    }
    seek=-1
  }
  function duck(t){
    if(!A)return
    duckEnd=Math.max(duckEnd,A.currentTime+t)
    smooth(duckMusic.gain,.34,.045)
    smooth(duckCar.gain,.59,.045)
    smooth(duckAmb.gain,.66,.055)
  }
  function cancelSay(){
    announcement=null
    if(speech)window.speechSynthesis?.cancel()
    speech=null
  }
  function say(t,rail=false){
    if(!A||stop()||!volume('fx')||cfg.say===0)return
    cancelSay()
    if(!rail)shot('say',.39)
    duck(1.25)
    announcement={t,at:A.currentTime+(rail ? .42:.78)}
  }
  function narrate(){
    if(!(state.bus||state.sub||state.rail) || cfg.say===0){if(speech||announcement)cancelSay();return}
    const api=window.speechSynthesis
    if(!announcement || announcement.at>time || !api)return
    const t=announcement.t
    announcement=null
    try{
      const u=speech=new SpeechSynthesisUtterance(t.replace(/\./g,'. ').replace(/(\d)-(\d)/g,'$1 다시 $2'))
      u.lang='ko-KR'
      const ko=api.getVoices().find(v=>/^ko/i.test(v.lang))
      if(ko)u.voice=ko
      u.rate=1.02
      u.volume=.69*volume('fx')*volume('all')
      u.onend=u.onerror=()=>{if(speech===u){speech=null;duckEnd=time+.18}}
      duck(Math.min(15,t.length*.26))
      api.speak(u)
    }catch{speech=null}
  }

  let foot=1,lastStep=-10,stride=0
  function step(k,v,sneak,floor){
    if(!A || stop() || !volume('fx'))return
    const run=v>5.2
    if(k==='jump'){shot('lift',.24,1.06);return}
    if(k==='step' && A.currentTime-lastStep<.122)return
    lastStep=A.currentTime
    stride=0
    foot=-foot
    const land=k==='land', amp=land ? .47:sneak ? .105:run ? .37:.245
    const speed=(land ? .86:sneak ? .9:run?1.1:1)*roll(.95,1.05)
    const force=land?1.14:sneak ? .91:.86+.27*sat(v/8)
    shot(variant(floor,5),amp*force*roll(.91,1.07),speed,foot*.105)
    if(state&&!state.inside&&state.rain>.05)shot('wet',amp*.68*state.rain,speed,foot*.14,.018)
    if(state&&!state.inside&&state.snow>.05)shot('snow',amp*.85*state.snow,speed,foot*.11)
    if(land){
      shot('land',.36,.92)
      shot(variant(floor,5),.23,.93,-foot*.14,.071)
    }
    if(land||run||Math.random()<.47)shot(variant('bag',3),amp*.167,roll(.9,1.13),-.21,.047)
  }
  function fxEvent(k,v=1,x=0,z=0){
    if(!A || stop() || !volume('fx'))return
    switch(k){
      case 'crash':
        if(allow(k,.21)){
          shot(v>.46?'crash':'dent',.22+.49*v,roll(.85,1.12),0,0,[x*2.7,z*2.7,-.43],motor)
          duck(.4)
        }
        break
      case 'horn':
        if(allow(k,.31))shot(k,.47,v,0,0,null,motor)
        break
      case 'door':shot(k,.39,v,.27);break
      case 'air':shot(k,.32,v,.38);break
      case 'cash':shot(k,.32);shot(v===2?'drink':'eat',.27,roll(.91,1.05),0,.62);break
      case 'post':shot(k,.36);break
      case 'card':if(allow(k,.22))shot(k,.235,roll(.98,1.02),.37);break
      case 'bell':shot(k,.39,1,-.32);duck(.64);break
      case 'ui':if(allow(k,.074))shot(k,.119,roll(.87,1.07));break
      case 'page':shot(k,.245,roll(.93,1.11),.12);break
      case 'star':shot('cp',.27,.72);break
      case 'win':case 'stamp':case 'start':
        if(k==='start'){wait=0;since=-9}
        duck(k==='stamp' ? .51:1.03)
        shot(k,k==='stamp' ? .58:.39)
        break
      case 'trrun9':return
      case 'mel9':duck(2);shot(k,.35);break
      case 'trin9':case 'trout9':shot(k,.29);break
      case 'pn12':shot(k,.44,v);break
      case 'um12':case 'wing12':case 'throw12':shot(k,.30,roll(.94,1.06));break
      default:shot(k,.36)
    }
  }
  // Street sources are listener-relative. Keep the two closest vehicles in stable slots.
  const slots=[{},{}]
  let pedestrian, walkAt=0, people=0
  function traffic(dt){
    const {x,y,z,cars,buses,rider,ppl}=state
    let first,second,d1=36*36,d2=d1
    function consider(c){
      const dx=c.x-x,dz=c.z-z
      if(Math.abs(dx)>36||Math.abs(dz)>36||c===rider||Math.abs((c.gy??c.g?.g?.position.y??y)-y)>6)return
      const d=(dx*dx+dz*dz)*((slots[0].c===c||slots[1].c===c) ? .76:1)
      if(d<d1){d2=d1;second=first;d1=d;first=c}
      else if(d<d2){d2=d;second=c}
    }
    for(const c of cars)if(!c.bus)consider(c)
    for(const c of buses)if(c.g&&!c.hid)consider(c)
    if(second===slots[0].c || first===slots[1].c)[first,second]=[second,first]
    for(let i=0;i<2;i++){
      const o=slots[i],c=i?second:first
      if(!c){o.c=null;continue}
      const v=Math.abs(c.v||0), bus=!!c.r, dx=c.x-x,dz=c.z-z,d=Math.hypot(dx,dz)
      const same=c===o.c
      if(!same && o.c){
        for(const key of ['pass'+i,'rubber'+i])if(loops.has(key))release(key,loops.get(key),.055)
      }
      const doppler=same?Math.max(.87,Math.min(1.14,1+(o.d-d)/(235*dt))):1
      const coord=[dx,dz,-.85]
      const amp=sat((36-d)/14)
      bed('pass'+i,bus?'passBus':'passCar',exterior,(bus ? .31:.21)*amp,(.74+sat(v/20)*.56)*doppler,.097,coord)
      bed('rubber'+i,'wheel',exterior,.205*sat(v/13)*amp,(.71+sat(v/23)*.6)*doppler,.115,coord)
      if(bus&&same&&o.v>.75&&v<=.75&&allow('stop',3))shot('brake',.4,1,0,0,coord,exterior)
      o.c=c;o.d=d;o.v=v
    }
    if(cycle%4===1){
      pedestrian=null
      people=0
      let near=40
      for(const p of ppl){
        if(!p.q)continue
        const d=(p.x-x)**2+(p.z-z)**2
        if(d<14*14)people++
        if(!p.wt&&d<near){near=d;pedestrian=p}
      }
    }
    if(pedestrian && time>=walkAt){
      const p=pedestrian
      walkAt=time+roll(.365,.507)
      shot(variant('stone',5),.094,roll(.77,.93),0,0,[p.x-x,p.z-z,-1.65],exterior)
    }
  }
  function crossing(){
    const {x,z,signal,clock}=state
    const grid=window.__WG
    if(!grid||time<limits.cross)return
    limits.cross=time+.49
    let min=13**2,coord
    for(let i=Math.floor((x-13)/40);i<=Math.floor((x+13)/40);i++)
      for(let j=Math.floor((z-13)/40);j<=Math.floor((z+13)/40);j++)
        for(const q of grid.get(i+','+j)||[]){
          if(q.r.k!==2||q.r.g==null||q.T.dead)continue
          const [a,b]=signal(clock,q.r.g)
          if(a||b)continue
          for(const [X,Z] of [q.a[0],q.a.at(-1)]){
            const d=(X-x)**2+(Z-z)**2
            if(d<min){coord=[X-x,Z-z];min=d}
          }
        }
    if(coord){shot('walk',.147,1,0,0,coord,exterior);limits.cross=time+1.13}
  }

  let scene, chimeAt=0, rustAt=0, birdAt=0
  // Road tiles already carry a short-segment spatial index. Prefer the path underfoot,
  // but still measure the width and distance of the nearest motor road.
  function surface(grid,x,z,green){
    let best=0,kind=-1,street=0
    const u=Math.floor(x/8),w=Math.floor(z/8)
    for(let i=u-1;i<=u+1;i++)for(let j=w-1;j<=w+1;j++){
      const bucket=grid.get(i+','+j)
      if(!bucket)continue
      for(const a of bucket){
        const dx=x-a[0],dz=z-a[1],vx=a[2]-a[0],vz=a[3]-a[1]
        const t=sat((dx*vx+dz*vz)/(vx*vx+vz*vz||1))
        const edge=a[4]-Math.sqrt((dx-t*vx)**2+(dz-t*vz)**2)
        const k=a[5]
        if(k===0)street=Math.max(street,sat((10+edge)/10)*sat(a[4]/4.5))
        if(edge>=0){
          const priority=(k===3||k===4?4:k===1||k===2?3:1)+sat(edge*.14)
          if(priority>best){best=priority;kind=k}
        }
      }
    }
    const floor=kind===3||kind===4&&green>.45?'wood':kind===0||kind===5?'road':
        green>.42||kind===2?'leaf':'stone'
    return {floor,street}
  }
  function location(){
    const {x,z,green,inside,under,roads,decking,pois,title,alt,ch}=state
    const mountain=sat((940-Math.hypot(x,z))/435)
    let palace=0,market=0,east=0,bell=0
    for(const p of pois){
      const dx=p.x-x,dz=p.z-z
      if(Math.abs(dx)>560||Math.abs(dz)>560)continue
      const d=Math.hypot(dx,dz)
      if(/근정전|인정전|종묘|덕수궁|인사동|광화문/.test(p.n))palace=Math.max(palace,sat((460-d)/220))
      if(/명동|광장시장|인사동|숭례문/.test(p.n))market=Math.max(market,sat((246-d)/165))
      if(/흥인지문|동대문/.test(p.n))east=Math.max(east,sat((550-d)/320))
      if(/명동성당|종묘|근정전/.test(p.n)&&d<175)bell=[dx,dz,8]
    }
    const forest=Math.max(green,mountain*.76,palace*.58)
    const wind=sat((alt-9)/42)
    const nearby=ch(x,z-11)||ch(x,z+11)||ch(x+10,z)||ch(x-10,z)
    const water=under?1:ch(x,z) ? .49:nearby ? .23:0
    const path=surface(roads,x,z,green)
    const tube=/터널|지하차도/.test(state.tunnelName())
    const floor=state.sub||state.rail?'floor':decking||/근정전|팔각정|정전|중화전|마루|계단/.test(title)?'wood':inside?'floor':under?'stone':path.floor
    return {mountain,forest,palace,market,east,water,wind,bell,floor,tube,avenue:path.street}
  }
  function ambience(dt){
    const {forest,wind,market,bell,water,avenue,tube}=scene
    const {tod,inside,under,car,rider,fp,passengers}=state
    const cabin=rider||car&&fp&&!car.m.bike
    const night=tod===2
    const street=avenue*(1-.68*forest)*(night ? .66:1)
    const quietSky=1-.92*wind
    const gust=1+.5*(state.snow||0)+.15*Math.sin(time*.37)+.089*Math.cos(time*.65)
    const snow=state.snow||0
    const wet=state.sub||state.rail?0:state.rain||0
    bed('rain','rain20',exterior,.40*wet,cabin ? .9:1,.7)
    bed('umb','umb20',exterior,state.umb ? .26*wet:cabin ? .22*wet:0,cabin ? .8:1,.2)
    const flow=.94+.10*Math.sin(time*.26)
    smooth(wall.frequency,inside?970:cabin?1420:under?4100:16500-12600*snow,.19)
    smooth(exterior.gain,inside ? .26:cabin ? .47:under ? .64:1-.48*snow,.39)
    smooth(hood.frequency,cabin?1190:14500,.14)
    smooth(motor.gain,cabin ? .72:1,.15)
    smooth(room.gain,inside ? .42:cabin ? .085:0,.29)
    smooth(tunnel.gain,tube ? .62:under ? .14:0,.26)
    const train=state.train, rail=state.rail, sub=state.sub
    const store=sub?.rm?.k
    const hall=inside&&/서울역|용산역|맞이방|대합실/.test(state.title+' '+state.site)
    if(sub||rail||hall){
      const moving=train?(train.ph==='run'?1:train.ph==='dep'?sat(train.t/7.2):sat(1-train.t/7.2)):rail?sat(Math.abs(rail.v)/30):0
      const riding=!!(train||rail)
      const shop=store!=null
      smooth(room.gain,shop ? .28:riding ? .16:.42,.37)
      smooth(tunnel.gain,shop ? .04:riding ? .17:.49,.4)
      smooth(exterior.gain,.058,.38)
      if(!volume('amb'))return
      bed('crowd','market',duckAmb,shop ? .049:riding ? .065:.18,.91,1.13,null,.28)
      if(shop){
        bed('shop',['cafe','kitchen','fridge','fabric'][store],duckAmb,.149,.99,.68,null,-.32)
        if(time>(limits.shop||0)){
          limits.shop=time+roll(8,21)
          shot(['cup','cup','bell12','bag1'][store],.086,roll(.82,1.11),-.27,0,null,duckAmb)
        }
      }else{
        bed('rail','trrun9',duckAmb,moving*.32,.68+moving*.36,.39)
        bed('rail2','tracks',duckAmb,moving*(rail ? .27:.15),.56+.61*moving,.34,null,-.28)
        bed('vent','fridge',duckAmb,riding ? .092:.059,.79,.8)
      }
      return
    }
    if(!volume('amb'))return
    const mkt=inside&&/광장시장/.test(state.title+' '+state.site)
    if(mkt){bed('mktA','market',duckAmb,.26,.97,1.1,null,.24);bed('mktB','kitchen',duckAmb,.21,1.02,.8,null,-.3)}
    bed('wetStreet','spray',exterior,.108*wet*street,1,.7,null,-.28)
    if(cfg.life && wind<.61 && !under){
      traffic(dt)
      crossing()
    }else people=0
    bed('lane','lane',exterior,(.127-.072*street)*(1-.7*forest)*quietSky*(night ? .66:1),.98,.93,null,-.26)
    bed('road','street',exterior,.243*street*quietSky*flow,1,.76,null,.23)
    bed('market','market',exterior,quietSky*Math.max(market*.19,sat(people/9)*.11)*(night ? .68:1),1,.91,null,-.18)
    bed('woods','grove',exterior,!night?forest*(tod===1 ? .098:.165):0,1,.86,null,.33)
    bed('wind','breeze',exterior,(.078+forest*.122)*gust,.91+wind*.24,1.06,null,-.32)
    bed('sky','high',exterior,wind*.174*gust,.94,.8,null,.21)
    bed('crickets','bugs',exterior,(night ? .107:tod===1 ? .036:0)*(.14+forest*.86),.98,1.4,null,.41)
    bed('river','water',exterior,water*.386,.98,.46,null,-.24)
    bed('passengers','market',exterior,passengers?(.084+.063*sat(passengers/16))*(cabin?1.85:1):0,.89,.62,null,-.3)
    if(time>=birdAt&&!night&&!inside&&forest>.3){
      birdAt=time+roll(8,23)
      shot(variant('bird',3),.24,roll(.88,1.13),0,0,[roll(-7,7),roll(-9,9),5],exterior)
    }
    if(time>=rustAt&&forest>.35){
      rustAt=time+roll(4,13)
      shot(variant('rust',3),.082,roll(.71,1.02),0,0,[roll(-5,5),roll(-4,4),-.5],exterior)
    }
    if(bell&&time>=chimeAt&&!night&&!inside){
      chimeAt=time+roll(94,181)
      shot('temple',.48,scene.palace ? .79:1.26,0,0,bell.map(v=>v*.16),exterior)
    }
  }
  let braking=false, prevV, gear=0, prevSpeed=0, shifted=0, blink=-1, throttle=0, brake=0
  const kind=v=>v.m.bike?'bike':v.type==='sport'?'sport':v.type==='bus'?'bus':'car'
  const banks={bike:[1680,3750,6850],car:[860,2020,4410],sport:[1090,3150,6270],bus:[620,1170,2020]}
  const gears={bike:[24],car:[9,16,24,33,45],sport:[13,22,32,43,56],bus:[5,10,16,22,32]}
  function drive(){
    const {car:v,rider,skid,bl,siren}=state
    bed('sir','siren',exterior,.31*siren,1,.21)
    if(!v&&!rider){prevV=null;return}
    const k=v?kind(v):'bus'
    const speed=Math.abs((v?v.sp:rider.v)||0), bands=gears[k]
    if(prevV!==(v||rider)){gear=0;prevV=v||rider;prevSpeed=speed;blink=-1;braking=false}
    const load=v?sat(throttle):sat((speed-prevSpeed)*5+.18)
    const last=gear
    while(gear<bands.length-1 && speed>bands[gear])gear++
    while(gear>0 && speed<bands[gear-1]*.81)gear--
    if(last!==gear){
      shifted=time
      if(v)shot('gear',.131,gear>last ? .86:1.03,0,0,null,motor)
    }
    const rpm=sat(speed/bands[gear]*.88+load*.162)
    const [idle,mid,top]=banks[k]
    const target=idle+(top-idle)*rpm*(v?.hp<=0?0:1)
    const level=(v?.hp<=0?0:(.23+load*.17+rpm*.067))*(time-shifted<.15 ? .71:1)
    const a=sat((Math.log(target/idle)/Math.log(mid/idle)-.23)*1.72)
    const b=sat((Math.log(target/mid)/Math.log(top/mid)-.21)*1.71)
    const rate=r=>Math.max(.69,Math.min(1.48,target/r))
    bed('idle',k+'0',motor,level*Math.cos(a*1.5708),rate(idle),.088)
    bed('rev',k+'1',motor,level*Math.sin(a*1.5708)*Math.cos(b*1.5708),rate(mid),.083)
    bed('red',k+'2',motor,level*Math.sin(b*1.5708),rate(top),.071)
    bed('spray','spray',motor,(state.rain||0)*.175*sat(speed/14),.89+speed*.009,.27)
    bed('wheel','wheel',motor,.227*sat(speed/18),.61+sat(speed/40)*.93,.17)
    bed('slide','skid',motor,v?skid*.27:0,v?.off ? .52:.92+rpm*.11,.069)
    if(((k==='bus'&&speed<.6&&prevSpeed>=.6)||(!braking&&brake&&v&&speed>3))&&allow('brake',2.2))
      shot('brake',k==='bus' ? .25:.115,k==='bus' ? .79:1.27,0,0,null,motor)
    braking=!!brake
    prevSpeed=speed
    const phase=Math.floor(performance.now()/330)%2
    if(bl && phase!==blink)shot(phase?'tick':'tock',.157,1,bl*.32)
    blink=bl?phase:-1
  }
  let before=0,px=0,pz=0
  function tick(){
    suspend()
    if(sleeping)return
    time=A.currentTime
    const dt=Math.max(.02,Math.min(.45,time-before))
    before=time
    cycle++
    state=read()
    const {intro,x,z,course,tod,airborne,moving,sneak,third}=state
    if(time>duckEnd){
      for(const g of [duckMusic,duckAmb,duckCar])smooth(g.gain,1,.4)
    }
    if(intro){score('intro');return}
    if(!scene||cycle%3===0||Math.abs(x-px)+Math.abs(z-pz)>2){
      scene=location()
      // Preload two variations of the current surface.
      if(!state.car&&!state.rider&&volume('fx')){
        const set=scene.floor
        for(let n=0;n<2;n++)if(!buffers.has(set+n)&&!failed.has(set+n))need(set+n)
      }
    }
    const theme=['town','court','court','night','hill'][course]||
      (scene.mountain>.34?'hill':scene.east>.41||tod===2?'night':scene.palace>.3?'court':'town')
    const shop=state.sub?.rm?.k
    score(shop!=null?['town','intro','night','hill'][shop]:theme)
    smooth(music.gain,volume('music')*(shop!=null ? .49:state.sub||state.rail ? .51:1),.48)
    narrate()
    drive()
    ambience(dt)
    trim()
    const dist=Math.hypot(x-px,z-pz)
    if(moving&&!airborne&&dist<3){
      stride+=dist
      if(stride>(sneak ? .86:moving>5.2?2.11:1.56)&&(!third||time-lastStep>.55))
        step('step',moving,sneak,scene.floor)
    }else stride=0
    px=x;pz=z
  }
  return {
    fx:fxEvent, radio, say, cancelSay,
    busReady(){
      if(!A||stop()||!volume('fx'))return
      for(const k of ['bus0','card','bell','air','say'])
        if(!buffers.has(k)&&!failed.has(k))need(k,true)
    },
    foot:(k,v,s)=>step(k,v,s,scene?.floor||'stone'),
    start(v){
      throttle=brake=0
      if(v.type==='cycle')return
      if(A&&!stop()&&volume('fx'))for(let i=0;i<3;i++){
        const key=kind(v)+i
        if(!buffers.has(key)&&!failed.has(key))need(key)
      }
      if(v.type==='bus')fxEvent('air')
      else shot('ignite',.236,v.m.bike?1.36:v.type==='sport'?1.14:.93,0,0,null,motor)
    },
    set(g,b){throttle=g;brake=b},
    end(){prevV=null;seek=-1},
    horn(v){if(v)fxEvent('horn',v.m.bike?1.49:v.type==='bus' ? .67:v.type==='sport'?1.12:1)}
  }
}
