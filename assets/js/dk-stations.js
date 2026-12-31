/* DK Fitness • máy tập dùng chung hệ tọa độ với bộ xương, đơn vị mét.
   +Y lên, +Z về trước người tập. Chỉ tạo mesh khi mở máy lần đầu. */
window.createDKStations = function (T, scene, { chromeMat, rubberMat, trimGoldMat, syncCableSeg }) {
  const frame = new T.MeshStandardMaterial({color:0x343941, roughness:.42, metalness:.48});
  const steel = new T.MeshStandardMaterial({color:0x656971, roughness:.43, metalness:.57});
  const pad = new T.MeshStandardMaterial({color:0x161616, roughness:.75});
  const accent = new T.MeshStandardMaterial({color:0xc8102e, roughness:.38, metalness:.24});
  const cable = new T.MeshStandardMaterial({color:0x0e0e0e, roughness:.56});
  const cylinder = new T.CylinderGeometry(1,1,1,32);
  const boxes = new Map();
  const halfPi = Math.PI / 2, diagonal = Math.SQRT1_2;
  const sides = [-1,1];
  function group(parent,name,x=0,y=0,z=0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  function part(parent,geometry,material,x,y,z) {
    const o = new T.Mesh(geometry,material);
    o.position.set(x,y,z);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  // Round the edges of cushions and powder-coated beams using a shared geometry.
  function box(parent,material,x,y,z,w,h,d,r=.007) {
    const key = [w,h,d,r].join('/');
    if (!boxes.has(key)) {
      r = Math.min(r,w*.48,h*.48,d*.48);
      const n = r ? 6 : 1;
      const geo = new T.BoxGeometry(w,h,d,n,n,n);
      if (r) {
        const {position,normal} = geo.attributes;
        const v = new T.Vector3(), core = new T.Vector3();
        const limits = new T.Vector3(w/2-r,h/2-r,d/2-r);
        const min = limits.clone().negate();
        for (let i=0;i<position.count;i++) {
          v.fromBufferAttribute(position,i);
          for (const axis of ['x','y','z']) {
            if (Math.abs(v[axis]) > 1e-6) v[axis] = Math.sign(v[axis])*limits[axis]+v[axis]*r/(limits[axis]+r);
          }
          core.copy(v).clamp(min,limits);
          v.sub(core).normalize();
          normal.setXYZ(i,v.x,v.y,v.z);
          core.addScaledVector(v,r);
          position.setXYZ(i,core.x,core.y,core.z);
        }
      }
      boxes.set(key,geo);
    }
    return part(parent,boxes.get(key),material,x,y,z);
  }
  function tube(parent,material,x,y,z,r,length,axis='y') {
    const o = part(parent,cylinder,material,x,y,z);
    o.scale.set(r,length,r);
    if (axis==='x') o.rotation.z = halfPi;
    if (axis==='z') o.rotation.x = halfPi;
    return o;
  }
  function ring(parent,material,x,y,z,r,thickness) {
    const o = part(parent,new T.TorusGeometry(r,thickness,8,40),material,x,y,z);
    o.rotation.y = halfPi;
    return o;
  }
  function beam(parent,material,x,y1,z1,y2,z2,w,h=w) {
    const o = box(parent,material,x,(y1+y2)/2,(z1+z2)/2,w,h,Math.hypot(y2-y1,z2-z1));
    o.rotation.x = -Math.atan2(y2-y1,z2-z1);
    return o;
  }
  function stabilizer(parent,z,width) {
    box(parent,frame,0,.045,z,width,.07,.095);
    for (const s of sides) box(parent,rubberMat,s*(width/2-.045),.042,z,.096,.084,.106,.012);
  }
  function badge(parent,x,y,z) {
    // Three inlaid diagonal marks are repeated on the tower and leg press.
    for (let i=-1;i<=1;i++) box(parent,i===0?trimGoldMat:accent,x,y,z+i*.032,.006,.058,.017,.002).rotation.x=-.34;
  }

  function makePress() {
    const base = group(scene,'DK • Leg Press');
    stabilizer(base,-.73,.93);
    stabilizer(base,1.03,.93);
    const track = group(base,'Rails',0,.5,0);
    track.rotation.x = Math.PI/4;
    const sled = group(track,'Sled');
    const tread = group(sled,'Footplate');
    // Local Y follows the runners. Local -Z points towards the toes.
    box(tread,frame,0,.031,0,.645,.052,.413,.018);
    box(tread,rubberMat,0,.006,0,.614,.012,.388,.005);
    for (let i=-7;i<=7;i++) box(tread,steel,0,0,i*.024,.584,.003,.006,0);
    box(tread,accent,0,.025,-.208,.604,.022,.005,.002);
    box(sled,steel,0,.096,.239,.76,.094,.083);
    const struts = sides.map(s=>box(sled,frame,s*.273,.077,0,.048,.049,1));
    const back = group(base,'Seat back',0,.5,0);
    back.rotation.x = -40*Math.PI/180;
    box(back,frame,0,.35,-.185,.115,.96,.066);
    box(back,pad,0,.271,-.144,.406,.644,.072,.035);
    box(back,pad,0,.717,-.119,.304,.237,.088,.037);
    box(back,accent,0,.615,-.179,.246,.012,.009,.004);
    box(base,pad,0,.358,.045,.404,.081,.34,.033).rotation.x=-.12;
    box(base,frame,0,.301,.038,.41,.042,.322);
    beam(base,frame,0,.062,-.63,.57,-.32,.077);
    beam(base,steel,0,.07,.14,.305,.035,.073);
    for (const z of [-.61,.12]) box(base,frame,0,.067,z,.74,.058,.065);
    for (const s of sides) {
      const x = s*.367;
      box(base,frame,x,.083,.15,.068,.082,1.81);
      box(base,frame,x,.637,1.03,.068,1.106,.073);
      beam(base,frame,x,.11,-.012,1.153,1.03,.064,.076);
      beam(base,steel,x,.117,.695,.543,1.03,.044);
      tube(track,chromeMat,x,.403,.245,.023,1.404);
      for (const y of [-.278,1.096]) box(track,steel,x,y,.281,.085,.07,.142);
      for (const y of [.424,1.074]) tube(track,rubberMat,x,y,.245,.039,.036);
      tube(sled,steel,x,0,.245,.042,.219);
      for (const y of [-.10,.10]) tube(sled,accent,x,y,.245,.044,.014);
      box(sled,frame,x,.026,.116,.067,.16,.283,.013);
      box(sled,steel,s*.325,.028,0,.078,.058,.101);
      tube(sled,chromeMat,s*.51,.01,.141,.025,.347,'x');
      for (let i=0;i<3;i++) {
        const px = s*(.443+.049*i);
        tube(sled,pad,px,.01,.141,.189,.046,'x');
        ring(sled,steel,px+s*.023,.01,.141,.171,.005);
      }
      tube(sled,frame,s*.568,.01,.141,.124,.011,'x');
      ring(sled,accent,s*.575,.01,.141,.113,.005);
      tube(sled,trimGoldMat,s*.59,.01,.141,.043,.042,'x');
      tube(sled,steel,s*.686,.01,.141,.026,.006,'x');
      box(base,steel,s*.23,.313,.019,.074,.045,.105);
      tube(base,chromeMat,s*.257,.374,.098,.014,.134);
      tube(base,rubberMat,s*.257,.441,.008,.019,.232,'z').name='Seat grip';
      tube(base,trimGoldMat,s*.257,.441,-.11,.02,.012,'z');
      badge(base,s*.402,.083,.396);
      for (const y of [.143,1.136]) tube(base,trimGoldMat,s*.405,y,1.03,.014,.012,'x');
    }
    return {base,sled,tread,struts};
  }

  function makeLat() {
    const base = group(scene,'DK • Lat Pulldown');
    const tower = group(base,'Tower');
    const stack = group(tower,'Selected plates');
    const bar = group(base,'Pulldown bar');
    const handle = group(base,'Single grip');
    const rollers = group(base,'Thigh rollers');
    stabilizer(base,-.17,.64);
    stabilizer(base,.87,1.12);
    box(base,frame,0,.086,.349,.097,.068,1.11);
    box(base,frame,0,.245,0,.093,.364,.093);
    tube(base,chromeMat,0,.394,0,.036,.106);
    box(base,accent,0,.391,0,.1,.022,.10);
    box(base,steel,0,.436,0,.316,.033,.315);
    box(base,pad,0,.47,0,.361,.064,.395,.029);
    box(rollers,frame,0,.352,.296,.045,.517,.054);
    tube(rollers,chromeMat,0,.624,.296,.019,.133);
    tube(rollers,steel,0,.673,.296,.022,.48,'x');
    for (const s of sides) {
      tube(rollers,pad,s*.134,.673,.296,.064,.2,'x');
      tube(rollers,accent,s*.235,.673,.296,.055,.006,'x');
      tube(rollers,trimGoldMat,s*.242,.673,.296,.019,.009,'x');
      box(tower,frame,s*.219,1.052,.87,.056,2.035,.093,.015);
      box(tower,steel,s*.218,1.173,.927,.038,1.68,.014);
      box(tower,accent,s*.219,1.815,.82,.051,.068,.013);
      tube(tower,chromeMat,s*.094,1.053,.87,.011,1.92);
      beam(tower,frame,s*.218,.12,.68,.577,.87,.047);
      box(tower,frame,s*.211,.095,.805,.066,.05,.337);
      badge(tower,s*.25,1.205,.87);
      beam(tower,steel,s*.044,1.862,.832,2.09,.428,.026,.045);
    }
    box(tower,frame,0,.118,.87,.458,.067,.228);
    box(tower,frame,0,2.059,.87,.493,.102,.159,.021);
    box(tower,frame,0,1.858,.87,.442,.044,.074);
    box(tower,frame,0,2.095,.53,.113,.068,.838,.017);
    box(tower,accent,0,2.099,.112,.116,.046,.014);
    box(tower,steel,0,1.352,.943,.31,1.355,.019);
    for (let i=0;i<12;i++) {
      const y = .173+i*.041, holder = i<7 ? tower : stack;
      box(holder,pad,0,y,.87,.318,.037,.142,.008);
      box(holder,steel,-.098,y,.798,.068,.009,.004,0);
      tube(holder,cable,0,y,.797,.007,.007,'z');
    }
    tube(stack,trimGoldMat,0,.46,.773,.012,.067,'z');
    tube(stack,accent,0,.46,.736,.021,.018,'z');
    box(stack,steel,0,.665,.87,.263,.043,.132);
    tube(stack,chromeMat,0,.701,.87,.018,.051);
    const housings = [.195,.81].map(z=>group(tower,'Pulley bracket',0,2.008,z));
    const wheels = housings.map(bracket=>{
      const rotor = group(bracket,'Pulley');
      tube(rotor,pad,0,0,0,.061,.037,'x');
      for(const s of sides) {
        ring(rotor,steel,s*.02,0,0,.049,.005);
        tube(rotor,trimGoldMat,s*.027,0,0,.014,.023,'x');
        box(rotor,accent,s*.022,.029,0,.005,.031,.01,0);
        box(bracket,frame,s*.043,.043,0,.014,.112,.034);
      }
      return rotor;
    });
    const topLine=tube(tower,cable,0,2.068,.503,.004,.615,'z');
    const loadLine = tube(tower,cable,0,0,0,.004,1);
    const pullLine = tube(base,cable,0,0,0,.004,1);
    loadLine.name='Stack cable';
    pullLine.name='Grip cable';
    const stopper = part(base,new T.SphereGeometry(.023,16,12),rubberMat,0,0,0);
    tube(bar,chromeMat,0,0,0,.014,.844,'x');
    tube(bar,frame,0,0,0,.026,.084,'x');
    tube(bar,steel,0,.029,0,.01,.059);
    for(const s of sides) {
      tube(bar,rubberMat,s*.35,0,0,.019,.141,'x');
      tube(bar,trimGoldMat,s*.278,0,0,.02,.011,'x');
      const tip = tube(bar,steel,s*.469,-.021,0,.015,.108,'x');
      tip.rotation.z += s>0 ? -.415 : .415;
      tube(bar,accent,s*.52,-.043,0,.02,.015,'x');
    }
    tube(handle,rubberMat,0,0,0,.017,.155,'z');
    const straps = sides.map(s=>tube(handle,steel,0,0,s*.076,.007,.108));
    return {base,tower,stack,bar,handle,rollers,loadLine,pullLine,wheels,stopper,straps,topLine,housings};
  }

  // Seated machines. The frame is stationary. Each lever is a rigid
  // assembly rotating about one bearing, including its grip and end caps.
  const seatedUnits = new Map();
  const graphite = new T.MeshStandardMaterial({color:0x32363b,roughness:.44,metalness:.32});
  const alloy = new T.MeshStandardMaterial({color:0x969da1,roughness:.38,metalness:.54});
  const vinyl = new T.MeshStandardMaterial({color:0x25272a,roughness:.66,metalness:.05});
  const ink = new T.MeshStandardMaterial({color:0x131519,roughness:.57,metalness:.16});
  const seatY=.454, pressPivot=.15, pressRadius=.844, pressZ=.295;
  const flyRadius=.573, flyHeight=1.006, flyZ=-.027;
  const flyAngle=d=>1.335-1.56*d, pressAngle=d=>-.132+.367*d;
  function makeSeated(prop) {
     const fly=prop==='pec_deck', curl=prop==='leg_curl', leg=curl||prop==='leg_ext';
    const label=leg ? (curl?'Leg Curl':'Leg Extension') : fly?'Pec Deck':'Chest Press';
    const base=group(scene,'DK • '+label);
    const levers=[];
    const tilt=fly?-.052:-.14;
    const towerX=fly?0:-.56, towerZ=fly?-.58:-.36, top=fly?1.765:1.466;
    // Welded chassis with separate floor skids and moulded end caps.
    stabilizer(base,-.59,fly?.75:1.33);
    if(fly) stabilizer(base,.21,.53);
    for(const s of sides){
      const x=s*(fly?.116:.46);
      const z=fly?.214:.592;
      box(base,graphite,x,.063,(z-.59)/2,.085,.09,z+.6,.017);
      box(base,rubberMat,x,.046,z,.105,.09,.118,.013);
      tube(base,alloy,x,.11,z-.035,.012,.011);
    }
    if(!fly) box(base,graphite,0,.082,.025,.927,.08,.11,.012);
    box(base,frame,0,.105,-.246,.126,.11,.697,.013);
    const back=group(base,'Upholstery • '+label,0,.496,-.117);
    back.rotation.x=tilt;
    box(back,graphite,0,.311,-.111,.091,.835,.079,.014);
    box(back,ink,0,.316,-.054,.31,.657,.057,.027);
    box(back,vinyl,0,.327,-.012,.321,.65,.09,.043);
    for(const s of sides) {
      box(back,pad,s*.144,.302,.003,.047,.567,.086,.023);
      box(back,accent,s*.164,.307,-.012,.008,.518,.008,.003);
      tube(back,alloy,s*.055,.632,-.087,.009,.012,'z');
    }
    box(back,vinyl,0,.758,-.012,.235,.192,.085,.04);
    box(back,accent,0,.853,-.008,.125,.008,.032,.003);
    beam(base,graphite,0,.14,-.48,.832,fly?-.242:-.279,.081);
    box(base,steel,0,.222,.07,.106,.293,.113,.013);
    box(base,alloy,0,.355,.07,.079,.142,.084,.007);
    for(let i=0;i<4;i++) tube(base,ink,.041,.31+i*.022,.07,.005,.006,'x');
    tube(base,accent,.083,.289,.07,.022,.078,'x');
    box(base,ink,0,seatY-.064,.057,.368,.052,.407,.023);
    box(base,accent,0,seatY-.044,.057,.378,.012,.421,.005);
    box(base,vinyl,0,seatY-.021,.057,.386,.067,.425,.032);
    // Selectorized load tower, guide rods, fixed return sheave and moving pin.
    const tower=group(base,label+' tower',towerX,0,towerZ);
    if(!fly) tower.rotation.y=.36;
    box(tower,graphite,0,top/2,-.088,.37,top-.084,.042,.019);
    box(tower,ink,0,top/2,-.061,.313,top-.145,.018,.008);
    for(const s of sides) {
      box(tower,graphite,s*.183,top/2,0,.062,top,.163,.027);
      box(tower,alloy,s*.183,top/2,.082,.029,top-.105,.006,.002);
      tube(tower,chromeMat,s*.1,top/2,.021,.012,top-.1);
      tube(tower,ink,s*.1,.133,.021,.028,.09);
    }
    box(tower,graphite,0,top-.041,0,.42,.103,.172,.045);
    box(tower,accent,0,top-.094,.082,.32,.009,.008,.003);
    const stack=group(tower,label+' selected plates');
    for(let i=0;i<14;i++){
      const y=.188+.033*i;
      const parent=i<8?tower:stack;
      box(parent,i===13?steel:pad,0,y,.021,.292,.031,.125,.006);
      tube(parent,alloy,0,y,.084,.006,.006,'z');
      box(parent,alloy,-.106,y,.085,.029,.005,.002,.001);
    }
    tube(stack,accent,0,.452,.114,.016,.066,'z');
    tube(stack,chromeMat,0,.675,.021,.022,.098);
    const line=tube(tower,cable,0,1,.021,.005,1);
    const pulley=tube(tower,steel,0,top-.155,-.029,.05,.063,'x');
    for(const s of sides) tube(tower,alloy,s*.034,top-.155,-.029,.054,.007,'x');
    for(let i=-1;i<=1;i++) box(tower,i===0?accent:alloy,i*.033,top-.042,.089,.02,.05,.007,.003).rotation.z=-.31;
    if(leg){
       const pivotY=.52, pivotZ=.429;
       const rotor=group(base,label+' lever',0,pivotY,pivotZ);
       const offset=curl?-.098:.098;
       for(const s of sides){
         // Side-mounted grips leave room for the thighs.
         beam(base,graphite,s*.267,.10,.02,.584,.036,.058);
         box(base,graphite,s*.267,.616,.036,.05,.091,.052);
         box(base,graphite,s*.31,.122,.02,.31,.07,.075);
         tube(base,alloy,s*.267,.639,.135,.016,.237,'z');
         const grip=group(base,label+' grip '+s,s*.267,.639,.151);
         tube(grip,rubberMat,0,0,0,.018,.165,'z');
         tube(grip,accent,0,0,.09,.021,.013,'z');
         beam(base,graphite,s*.306,.114,.198,pivotY,pivotZ,.069);
         box(base,graphite,s*.38,.116,.199,.215,.084,.087);
         tube(base,steel,s*.314,pivotY,pivotZ,.093,.045,'x');
         tube(base,accent,s*.342,pivotY,pivotZ,.064,.016,'x');
         tube(base,chromeMat,s*.356,pivotY,pivotZ,.029,.022,'x');
         tube(base,steel,s*.278,pivotY,pivotZ,.042,.073,'x');
         beam(rotor,graphite,s*.247,0,0,-.355,offset,.048);
         tube(rotor,vinyl,s*.114,-.355,offset,.058,.204,'x');
         tube(rotor,alloy,s*.229,-.355,offset,.035,.044,'x');
         tube(rotor,accent,s*.27,-.355,offset,.022,.012,'x');
         if(curl){
           beam(base,steel,s*.21,.454,.14,.67,.247,.035);
           tube(base,vinyl,s*.108,.672,.247,.052,.188,'x');
         }
       }
       tube(rotor,steel,0,-.355,offset,.021,.539,'x');
       if(curl) tube(base,alloy,0,.672,.247,.018,.46,'x');
       return {base,rotor,stack,line,pulley,top};
     }
     if(fly){
      for(const s of sides) {
        beam(base,graphite,s*.154,1.711,-.57,1.711,-.027,.076);
        box(base,frame,s*.178,1.715,flyZ,.154,.076,.143,.022);
        tube(base,alloy,s*.194,1.73,flyZ,.031,.114);
        tube(base,accent,s*.194,1.779,flyZ,.042,.009);
      }
      box(base,graphite,0,1.714,flyZ,.39,.079,.088,.016);
    }else{
      box(base,frame,-.56,.049,-.348,.24,.082,.498,.015);
      box(base,graphite,0,.147,.295,.934,.071,.069);
      for(const s of sides){
        box(base,graphite,s*.414,.118,pressZ,.095,.123,.169,.023);
        tube(base,steel,s*.449,pressPivot,pressZ,.071,.164,'x');
      }
    }
    for(const s of sides){
      const arm=group(base,label+' lever '+s, s*(fly?.194:.482),fly?1.614:pressPivot,fly?flyZ:pressZ);
      levers.push({arm,s});
      if(fly){
        tube(arm,steel,0,.017,0,.088,.054);
        tube(arm,accent,0,.049,0,.08,.011);
        tube(arm,alloy,0,.076,0,.024,.082);
        box(arm,graphite,0,0,flyRadius/2,.055,.075,flyRadius+.038,.015);
        box(arm,alloy,0,-.032,flyRadius/2,.032,.015,flyRadius-.064,.005);
        tube(arm,steel,0,-.206,flyRadius,.025,.441);
        tube(arm,chromeMat,0,-.434,flyRadius,.018,.228);
        tube(arm,accent,0,-.397,flyRadius,.029,.016);
        tube(arm,chromeMat,0,-.596,flyRadius,.014,.258);
        const grip=group(arm,label+' grip '+s,0,flyHeight-1.614,flyRadius);
        tube(grip,rubberMat,0,0,0,.018,.19);
        for(const end of sides) tube(grip,alloy,0,end*.103,0,.021,.013);
        tube(arm,steel,0,-.046,0,.034,.02);
      }else{
        // The forward bend clears the elbow at the bottom of the stroke.
        beam(arm,graphite,0,.02,0,.629,.056,.06,.074);
        beam(arm,graphite,0,.623,.056,pressRadius,0,.06,.074);
        box(arm,alloy,s*.03,.335,.029,.006,.433,.024,.003).rotation.x=.089;
        tube(arm,steel,0,pressRadius,0,.038,.079,'x');
        tube(arm,chromeMat,-s*.125,pressRadius,0,.014,.261,'x');
        tube(arm,accent,-s*.066,pressRadius,0,.024,.018,'x');
        const grip=group(arm,label+' grip '+s,-s*.17,pressRadius,0);
        tube(grip,rubberMat,0,0,0,.018,.164,'x');
        tube(grip,alloy,-s*.087,0,0,.02,.012,'x');
        tube(arm,ink,s*.036,0,0,.068,.038,'x');
        tube(arm,accent,s*.057,0,0,.048,.008,'x');
        tube(arm,alloy,s*.065,0,0,.027,.014,'x');
      }
    }
    return {base,levers,stack,line,pulley,top};
  }
  // Share one analytic path between the machine and the arm solver.
  function seatedPose(prop,d,legAngle=0) {
    const fly=prop==='pec_deck', unit=seatedUnits.get(prop);
    if(!unit) return;
    if(unit.rotor) unit.rotor.rotation.x=legAngle;
    else for(const {arm,s} of unit.levers) {
      if(fly) arm.rotation.y=s*flyAngle(d);
      else arm.rotation.x=pressAngle(d);
    }
    const rise=d*(fly?.309:.216);
    unit.stack.position.y=rise;
    unit.line.scale.y=unit.top-.155-.724-rise;
    unit.line.position.y=.724+rise+unit.line.scale.y/2;
    unit.pulley.rotation.x=-rise/.05;
  }
  function seatedGrip(prop,d,s,point,normal) {
    if(prop==='leg_curl' || prop==='leg_ext'){
       point.set(s*.267,.639,.151);
       normal.set(0,-1,0);
     }else if(prop==='pec_deck'){
      const a=flyAngle(d);
      normal.set(s*Math.sin(a),0,Math.cos(a));
      point.set(s*.194,flyHeight,flyZ).addScaledVector(normal,flyRadius);
    }else{
      const a=pressAngle(d);
      normal.set(0,0,1);
      point.set(s*.312,pressPivot+pressRadius*Math.cos(a),pressZ+pressRadius*Math.sin(a));
    }
  }


  let press, lat;
  const twinPath={x:0,front:.195}, singlePath={x:.241,front:.465};
  function select(prop) {
    for(const [key,unit] of seatedUnits) unit.base.visible=prop===key;
    if(['chest_press','pec_deck','leg_ext','leg_curl'].includes(prop) && !seatedUnits.has(prop))
      seatedUnits.set(prop,makeSeated(prop));
    if (press) press.base.visible = false;
    if (lat) lat.base.visible = false;
    if (prop==='leg_press') {
      press ??= makePress();
      press.base.visible = true;
    }
    if (prop==='lat_pulldown' || prop==='iliac_cable') {
      lat ??= makeLat();
      lat.base.visible = true;
      const single = prop==='iliac_cable';
      const {x,front}=single ? singlePath : twinPath;
      lat.tower.position.x = x;
      lat.housings[0].position.z=front;
      lat.topLine.position.z=(.81+front)/2;
      lat.topLine.scale.y=.81-front;
      lat.bar.visible = lat.rollers.visible = !single;
      lat.handle.visible = single;
    }
  }

  // Foot and carriage are parameterized by the same distance along the rail.
  function pressPose(calf,depth,ankle) {
    const reach = calf ? .838 : .836 - .246*depth;
    const flex = calf ? (-16+35*depth)*Math.PI/180 : 0;
    ankle.set(.148,.5+diagonal*reach,diagonal*reach);
    if (press) {
      press.sled.position.y = reach + (calf ? .071*Math.cos(flex)+.13*Math.sin(flex) : .071);
      press.tread.position.z = calf ? -.28 : -.047;
      const end = press.tread.position.z-.112;
      for (const strut of press.struts) {
        strut.position.z = (.24+end)/2;
        strut.scale.z = .24-end;
      }
    }
    return -3*Math.PI/4 + flex;
  }
  function barPose(depth,center) {
    center.set(0,1.613-.536*depth,.121-.107*depth+.085*Math.sin(Math.PI*depth));
  }
  const tip = new T.Vector3(), exit = new T.Vector3(), delta = new T.Vector3();
  function pull(single,grip,depth,narrow=false) {
    const path = single ? singlePath : twinPath;
    exit.set(path.x,2.008,path.front-.06);
    delta.subVectors(exit,grip).normalize();
    tip.copy(grip);
    if (single) {
      delta.multiplyScalar(.117);
      tip.add(delta);
    } else tip.y += .056;
    const length=tip.distanceTo(exit);
    // Prep samples the extended position before the first rendered frame.
    if (depth===0) path.rest=length;
    if (!lat) return;
    const {bar,handle,stack,loadLine,pullLine,stopper,wheels,straps} = lat;
    bar.scale.x=narrow?.24:1;
    (single ? handle : bar).position.copy(grip);
    if (single) {
      for (let i=0;i<2;i++) syncCableSeg(straps[i],0,0,sides[i]*.076,delta.x,delta.y,delta.z,.006);
    }
    syncCableSeg(pullLine,exit.x,exit.y,exit.z,tip.x,tip.y,tip.z,.005);
    // Cable stop travels with the handle, below the top pulley.
    stopper.position.copy(tip).lerp(exit,.037/length);
    // A single fixed pulley takes up exactly the length paid out at the handle.
    const rise = Math.max(0,length-path.rest);
    stack.position.y = rise;
    syncCableSeg(loadLine,0,2.008,.87,0,.724+rise,.87,.005);
    for(const wheel of wheels) wheel.rotation.x = -rise/.061;
  }
  const clayLook = (color, roughness, metalness, envMapIntensity) => ({ color, roughness, metalness, envMapIntensity });
  const clayLight = clayLook(0x686c6f, .66, .08, .22);
  const clayMid   = clayLook(0x4d5155, .74, .04, .18);
  const clayDark  = clayLook(0x3a3e42, .78, .04, .16);
  const clayPad   = clayLook(0x303438, .86, 0,   .12);
  const clayMats = [
    [alloy, clayLight], [steel, clayLight],
    [frame, clayMid], [graphite, clayMid],
    [accent, clayDark], [cable, clayDark], [ink, clayDark],
    [pad, clayPad], [vinyl, clayPad]
  ].map(([m, clay]) => [m, clayLook(m.color.getHex(), m.roughness, m.metalness, m.envMapIntensity ?? 1), clay]);
  function setClay(on) {
    for (const [m, orig, clay] of clayMats) {
      const look = on ? clay : orig;
      m.color.setHex(look.color);
      m.roughness = look.roughness;
      m.metalness = look.metalness;
      m.envMapIntensity = look.envMapIntensity;
    }
  }
  return {select,pressPose,barPose,pull,seatedPose,seatedGrip,setClay};
};
