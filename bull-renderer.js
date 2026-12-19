// One depth-tested pixel buffer, shared by the worker and regular canvas fallback.
export function createBull(canvas, model, limit = 1600) {
  const ctx = canvas.getContext('2d');
  const raw = new Uint8Array(model);
  const count = Math.min(50000, Math.floor(raw.length/6));
  const points = new Float32Array(count*12);
  const spring = new Float32Array(count*4);
  const muzzle = new Float32Array(count);
  const clamp = t => Math.min(1,Math.max(0,t));
  const smooth = t => t*t*(3-2*t);
  const pack = (r,g,b) => 0xff000000 | ((b|0)<<16) | ((g|0)<<8) | (r|0);
  const colours = new Uint32Array(7*256);
  for (let i=0; i<256; i++) {
    const t = i/255, hot = t*t*t;
    colours[i] = pack(164*t+91*hot,159*t+96*hot,255*t);
    colours[256+i] = pack(220*t+35*hot,145*t+110*hot,250*t);
    colours[512+i] = pack(216*t+39*hot,194*t+61*hot,255*t);
    colours[768+i] = pack(56*t+138*hot,255*t,149*t+58*hot);
    colours[1024+i] = pack(255*t,54*t+106*hot,79*t+100*hot);
    colours[1280+i] = pack(96*t,255*t,230*t);
    colours[1536+i] = pack(255*t,136*t,165*t);
  }
  const sprayLimit=[105,350], spray=[0,0];
  const velocity=new Float32Array((sprayLimit[0]+sprayLimit[1])*2);
  for (let i=0; i<count; i++) {
    const p=i*6, k=i*12, ink=raw[p+5]>>6;
    const x = points[k] = (raw[p]+256*raw[p+1])*.5;
    const y = points[k+1] = (raw[p+2]+256*raw[p+3])*.5;
    const z = points[k+2] = raw[p+4]-100;
    const bear = x>500;
    const seed = points[k+3] = ((i*257)%997)/997;
    points[k+4] = (raw[p+5]&63)/63;
    points[k+5] = ink===2 ? (bear ? 1536 : 1280) : ink===1 ? 512 : bear ? 256 : 0;
    points[k+6] = Math.hypot(x-(bear ? 579 : 464), y-(bear ? 180 : 198));
    // Blend a rotating neck or foreleg into the torso, keeping the feet planted.
    const torso = points[k+8] = smooth(clamp((376-y)/136));
    const joint = points[k+9] = bear ?
      smooth(clamp((753-x)/69))*smooth(clamp((z-23)/30))*smooth(clamp((y-122)/42)) :
      smooth(clamp((x-290)/71))*torso;
    if (bear) muzzle[i]=smooth(clamp((738-x)/95))*smooth(clamp((156-y)/16));
    points[k+10] = bear ? smooth(clamp((883-x)/188)) : smooth(clamp((x-125)/173));
    // Leave the shadows open to the backdrop, retaining a luminous rim and eyes.
    const opacity = .30+.56*clamp(points[k+4]*.84+seed*.45);
    points[k+11] = ink===1 ? opacity+.09 : opacity;
    // Reuse a bounded subset of the surface for two fans of airborne fragments.
    if (joint>.8 && points[k+6]<(bear ? 39 : 42) && seed>.33 && spray[+bear]<sprayLimit[+bear]) {
      const index=(spray[0]+spray[1])*2;
      const angle=(bear ? -1.18 : 2.18)+((i%97)/96-.5)*2.65;
      const speed=(.012+.39*((i%163)/162)**1.12)*(bear ? 1 : .78);
      velocity[index]=Math.cos(angle)*speed;
      velocity[index+1]=Math.sin(angle)*speed;
      points[k+7]=index+1;
      spray[+bear]++;
    }
  }
  let image, pixels, depth, width, height;
  let view, frame=0, last=0, start=null, tiltX=0, tiltY=0;
  const mix = (a,b,t)=>a+(b-a)*t;

  // All chapters use the same model coordinates. In the last shot the
  // projected horn and paw, rather than the body centres, frame the action.
  function camera(right) {
    const {enter,exit,bear,arena} = view;
    const wide = Math.min(width*.536/460,height*.635/325);
    const close = right ? Math.min(width*.00246,height*.00336) : Math.min(width*.00212,height*.00282);
    const scale = mix(wide,close,arena);
    const solo = right ? mix(width+224*wide,width*.692,bear) :
      mix(-250*wide,width*.311,enter*(1-exit));
    const x = mix(solo-(right ? 745 : 250)*wide,width*(right ? .558 : .462)-(right ? 568 : 478)*close,arena);
    const y = mix(height*.505-(right ? 205 : 222)*wide,height*.535-(right ? 184 : 178)*close,arena);
    return {x,y,scale,dot:(1.23-.06*arena)*scale};
  }

  const impact=385, release=490, end=1380;
  function draw(now) {
    frame = 0;
    // Use the animation clock for both ends of the interval. Worker timestamps
    // and event arrival times need not share the same origin.
    if (start===-1) start=now;
    const dt = Math.max(.12,Math.min(1.5,(now-last)/16.67));
    last = now;
    const ms = start===null ? Infinity : Math.max(0,now-start);
    if (ms>=end) start=null;
    const clashing = start!==null;
    const range = (a,b) => smooth(clamp((ms-a)/(b-a)));
    const wind = range(0,220)-range(220,impact);
    const drive = range(200,impact)-range(release+42,770);
    const swing = range(260,impact)-range(release,680);
    // The bear takes the hit first. The bull follows through before dropping
    // its head, then both settle from a smaller return swing.
    const bearKick = range(release,675)-range(675,1150);
    const toss = range(release,602)-range(602,757);
    const bullKick = range(release+95,806)-range(806,1225);
    const settle = range(865,1110)-range(1110,end);
    const neck = .055*wind-.218*drive-.165*toss+.1*bullKick-.03*settle;
    const arm = .243*wind-.034*swing+.19*bearKick-.045*settle;
    const nod = .212*wind-.046*drive+.144*bearKick-.026*settle;
    const cn=Math.cos(neck)-1, sn=Math.sin(neck);
    const ca=Math.cos(arm)-1, sa=Math.sin(arm);
    const cm=Math.cos(nod)-1, sm=Math.sin(nod);
    const left=camera(false), rightCam=camera(true);
    // Aim the curved horn (464,198) and leading knuckles (579,180) at
    // the same point even when the aspect ratio changes.
    const lunge = (.043*width/left.scale+17)*drive-20*wind-14*bullKick+3*settle;
    const reach = (.053*width/rightCam.scale+12)*swing-14*wind-19*bearKick+4*settle;
    const hitX=width*.505, hitY=height*.535-5*rightCam.scale;
    const front=(ms-impact)*.82;
    const flash=ms>=impact ? 1-range(impact,release+56) : 0;
    const flight=clamp((ms-impact)/385);
    const burst=flight*(2-flight);
    const free=1-range(impact+260,1190);
    const detach=range(impact,release)*free;
    const spread=burst*free*Math.min(height,width*.72);
    const gravity=height*.108*flight*flight*free;
    const trail=detach*(1-range(release,impact+290));
    if (clashing) {
      // A quick punch-in. Hold the camera still at contact, then let it kick
      // back with the bodies. Only the canvas moves, never the text or page.
      const zoom=1+.062*(range(285,impact)-range(release,880))-.044*(wind+bullKick);
      const kick=range(release,535)-1.5*range(535,600)+.5*range(600,702);
      for (const cam of [left,rightCam]) {
        cam.x=hitX+(cam.x-hitX)*zoom+height*.007*kick;
        cam.y=hitY+(cam.y-hitY)*zoom-height*.013*kick;
        cam.dot*=zoom;
        cam.scale*=zoom;
      }
    }
    const hover = view.x!=null && !clashing;
    const targetX=hover ? (view.x/view.width-.5)*.255 : 0;
    const targetY=hover ? (view.y/view.height-.5)*.16 : 0;
    const ease=1-.76**dt;
    tiltX+=ease*(targetX-tiltX);
    tiltY+=ease*(targetY-tiltY);
    let moving=Math.abs(tiltX-targetX)+Math.abs(tiltY-targetY)>.0002;
    if (!moving) {tiltX=targetX;tiltY=targetY}
    const cursorX=view.x*width/view.width, cursorY=view.y*height/view.height;
    const radius=Math.min(width*.126,height*.225), decay=.56**dt;
    pixels.fill(0);
    depth.fill(-200);
    for (let i=0; i<count; i++) {
      const k=i*12, j=i*4;
      const x=points[k], y=points[k+1], z=points[k+2], seed=points[k+3];
      const right = x>500;
      const cam=right ? rightCam : left;
      if (!clashing && (cam.x+x*cam.scale < -32 || cam.x+x*cam.scale > width+32)) continue;
      const torso=points[k+8], joint=points[k+9], lean=points[k+10];
      let u=x, v=y, distance=z, light=points[k+4], palette=points[k+5], alpha=points[k+11];
      // Lower the shoulders relative to the head in the close-up, leaving
      // clearance for the headline above and the chapter controls below.
      if (!right) v+=view.arena*torso*(12-19*joint);
      if (clashing) {
        // Rotate the paw around the shoulder and the horns around the neck.
        if (right) {
          u += joint*(ca*(x-738)-sa*(y-148)+11*wind)-reach*torso*(.49*lean+.51*joint);
          v += joint*(sa*(x-738)+ca*(y-148)-7*swing)+lean*torso*(drive-9*bearKick-3*wind);
          u += muzzle[i]*(cm*(x-713)-sm*(y-107));
          v += muzzle[i]*(sm*(x-713)+cm*(y-107));
          distance += 13*joint*swing;
        } else {
          u += joint*(cn*(x-310)-sn*(y-196))+lunge*(torso*(.4+.6*lean)+(1-torso)*lean*.67);
          v += joint*(sn*(x-310)+cn*(y-196))+torso*(6*wind+15*drive-4*bullKick);
          distance += 8*joint*drive;
        }
        const wave=front>=0 ? clamp(1-Math.abs(points[k+6]-front)/70) : 0;
        if (wave>0) {
          if (seed<wave*1.65) palette=right ? 1024 : 768;
          light += wave*.32;
          alpha += (1-alpha)*wave;
        }
        if (flash && points[k+6]<18*flash) {
          palette=512;
          light+=flash*.85;
        }
      }

      // Small depth parallax and a screen-space spring keep the hover radius
      // consistent as the camera moves from full body to close-up.
      u=cam.x+(u+tiltX*z+.53*((i%17)/16-.5))*cam.scale;
      v=cam.y+(v+tiltY*z+.53*((i%13)/12-.5))*cam.scale;
      if (burst && free && points[k+7]) {
        // Detach at contact in screen space so the sprays carry on through
        // the recoil, then curve back into the original moving surfaces.
        const index=points[k+7]-1;
        const du=velocity[index]*spread, dv=velocity[index+1]*spread;
        u+=detach*(hitX-u)+du;
        v+=detach*(hitY-v)+dv+gravity;
        distance+=120*free;
        alpha+=free*(1-alpha);
        light+=free*(.24+.4*flash);
        if (seed<free) palette=seed<flash*.72 ? 512 : right ? 1024 : 768;
        // A few fast fragments leave short, tapering pixel streaks. Stamp
        // them directly into the same buffer, without a second particle pass.
        if (trail && index%6===0 && du*du+dv*dv>height*height*.004) {
          const tint=colours[(right ? 1024 : 768)+255]&0xffffff;
          for (let n=1; n<=6; n++) {
            const tx=Math.round(u-du*n*.041*trail), ty=Math.round(v-dv*n*.041*trail);
            if (tx<0 || ty<0 || tx+1>=width || ty+1>=height) continue;
            const at=ty*width+tx;
            const streak=tint|(((7-n)*35*trail)<<24);
            pixels[at]=streak;
            if (n<5) pixels[at+1]=pixels[at+width]=pixels[at+width+1]=streak;
          }
        }
      }
      const dx=u-cursorX, dy=v-cursorY;
      const r2=hover ? dx*dx+dy*dy : Infinity;
      if (r2<radius*radius || spring[j] || spring[j+1]) {
        const r=Math.sqrt(r2);
        const push = r<radius ? (1-r/radius)**2*radius*(.14+.2*seed)/(r+1) : 0;
        const tx=push ? dx*push : 0, ty=push ? dy*push : 0;
        const vx = spring[j+2] = (spring[j+2]+(tx-spring[j])*.29*dt)*decay;
        const vy = spring[j+3] = (spring[j+3]+(ty-spring[j+1])*.29*dt)*decay;
        spring[j] += vx*dt;
        spring[j+1] += vy*dt;
        if (Math.abs(tx-spring[j])+Math.abs(ty-spring[j+1])+Math.abs(vx)+Math.abs(vy)>.04) {
          moving = true;
        } else {
          spring[j]=tx;
          spring[j+1]=ty;
          spring[j+2]=spring[j+3]=0;
        }
        u+=spring[j];
        v+=spring[j+1];
      }
      const eye = points[k+5]>=1280;
      const dot = cam.dot*(eye ? 1.45 : .92+.2*light);
      const size=Math.max(1,Math.floor(dot+seed));
      const px = Math.round(u), py = Math.round(v);
      if (px<0 || py<0 || px+size>width || py+size>height) continue;
      const shade = eye ? 255 : Math.round(clamp(.19+light*(.86+.18*seed))*255);
      const colour = (colours[palette+shade]&0xffffff) | ((eye ? 255 : Math.round(alpha*255))<<24);
      for (let row=0; row<size; row++) {
        let index=(py+row)*width+px;
        for (let col=0; col<size; col++,index++) {
          if (distance>depth[index]) {
            depth[index]=distance;
            pixels[index]=colour;
          }
        }
      }
    }
    ctx.putImageData(image,0,0);
    if (moving || clashing) schedule();
  }
  function schedule() {
    if (view.active && !frame) frame=requestAnimationFrame(draw);
  }
  return state => {
    if (state.clash) {
      if (!view?.active || !view.ready || start!==null) return;
      start=-1;
    } else {
      view=state;
      if (!view.ready) start=null;
      if (!view.active) {
        spring.fill(0);
        tiltX=tiltY=0;
        if (frame) cancelAnimationFrame(frame);
        frame=0;
        return;
      }
      const ratio=Math.min(view.ratio,limit/view.width,1100/view.height);
      const next=Math.round(view.width*ratio), nextHeight=Math.round(view.height*ratio);
      if (width!==next || height!==nextHeight) {
        width=canvas.width=next;
        height=canvas.height=nextHeight;
        image=ctx.createImageData(width,height);
        pixels=new Uint32Array(image.data.buffer);
        depth=new Float32Array(pixels.length);
        spring.fill(0);
      }
    }
    schedule();
  };
}

if (typeof document === 'undefined') {
  self.onmessage = ({data}) => {
    const update = createBull(data.surface, data.model);
    self.onmessage = event => update(event.data);
  };
}
