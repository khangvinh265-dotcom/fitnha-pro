/* Original DK anatomical surfaces. Profile distances are in metres.
   Rings deform around the same joint centres as the motion and camera demo. */
window.createDKAnatomy = function (T, joints, muscleMaterials, fibres, coarse) {
  const surfaces = [];
  const surfaceMat = new T.MeshStandardMaterial({
    vertexColors:true, map:fibres, roughness:.78, metalness:0, envMapIntensity:.22
  });
  const neutral = new T.Color(0x565a5e);
  const clamp = a => Math.max(0,Math.min(1,a));
  const smooth = a => { a=clamp(a); return a*a*(3-2*a); };
  const peak = (v,w) => Math.exp(-(v*v)/(w*w));
  const oval = (x,y,w,h) => peak(x,w)*peak(y,h);
  const band = (y,a,b,f) => smooth((y-a)/f)*smooth((b-y)/f);

  // Signed height (positive for trunk, negative for limbs), width, depth, offset.
  const torso = [
    [-.102,.025,.028,0],[-.084,.109,.083,-.009],[-.06,.151,.105,-.009],
    [0,.164,.112,-.007],[.063,.157,.105,-.005],[.123,.137,.094,0],
    [.187,.119,.087,.004],[.253,.128,.096,.004],[.328,.149,.104,.002],
    [.406,.185,.118,0],[.477,.203,.111,0],[.513,.207,.093,-.002],
    [.544,.191,.077,-.007],[.562,.144,.066,-.01],[.582,.092,.059,-.009],
    [.611,.056,.048,0],[.623,.025,.029,0]
  ];
  const leg = [
    [-.872,.017,.02,0],[-.85,.032,.032,0],[-.805,.031,.033,-.001],
    [-.718,.036,.041,-.004],[-.627,.046,.057,-.01],[-.56,.053,.061,-.012],
    [-.494,.051,.055,-.005],[-.44,.052,.055,.003],[-.404,.054,.053,.003],
    [-.33,.061,.062,0],[-.235,.07,.078,0],[-.128,.082,.087,0],
    [-.052,.086,.096,0],[.004,.08,.097,-.003],[.055,.053,.069,0],[.077,.006,.01,0]
  ];
  const arm = [
    [-.558,.015,.016,0],[-.54,.028,.025,0],[-.496,.029,.027,.001],
    [-.412,.036,.037,.002],[-.353,.042,.043,.003],[-.301,.036,.04,0],
    [-.273,.036,.038,0],[-.225,.041,.044,0],[-.149,.048,.054,0],
    [-.078,.055,.058,0],[-.012,.062,.064,0],[.032,.058,.057,0],
    [.059,.036,.039,0],[.072,.003,.004,0]
  ];
  function section(curve,y,col) {
    let i=0;
    while(i<curve.length-2 && curve[i+1][0]<y) i++;
    const a=curve[Math.max(0,i-1)][col], b=curve[i][col];
    const c=curve[i+1][col], d=curve[Math.min(curve.length-1,i+2)][col];
    const t=(y-curve[i][0])/(curve[i+1][0]-curve[i][0]);
    return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)));
  }

  // Fields control the silhouette, shallow grooves, fibre direction and colour.
  // The strongest field supplies the group for picking on the deformed surface.
  function sculpt(profile,y,sin,cos,width,side) {
    const x=Math.abs(sin)*width, out=sin*side;
    const front=Math.max(cos,0), back=Math.max(-cos,0);
    let relief=0, key='', strength=0, u=sin, v=y, tint=1;
    function muscle(name,amount,bulge,fibre) {
      relief += amount*bulge;
      if (amount>strength) { strength=amount; key=name; u=fibre; }
    }
    if (profile===torso) {
      if (cos>=0) {
        const sternum=smooth(x/.013);
        const pectoral = band(y+.047*(x/.16)**2,.356,.519,.047) *
          smooth((.18-x)/.048)*sternum*front**.54;
        muscle('chest',pectoral,.034,(y-.45+.025*(1-x/.17))*(1+2.4*x)*7);
        relief -= .006*peak(y-.366+.026*(x/.155)**2,.0085)*front;
        relief += .004*oval(x-.073,y-.445-.13*x,.066,.026);
        relief -= .006*peak(x,.009)*band(y,.14,.54,.04);
        relief += .005*peak(y-.511-.018*x/.17,.009)*front;
        relief -= .003*peak(y-.526-.018*x/.17,.009)*front;
        for (const [i,h] of [.331,.275,.218,.16].entries()) {
          const b=oval(x-.035,y-h-.05*x,.034,.032);
          muscle('abs',b*sternum,.015-i*.001,x*12);
        }
        const flank = band(y,.078,.345,.07)*peak(x-.096+.11*(y-.2),.043);
        muscle('obliques',flank,.009,(x-y*.35)*10);
        // Serratus and the inguinal fold meet the oblique on a diagonal.
        for(let i=0;i<3;i++) relief += .005*oval(x-.123,y-.294-.025*i-.54*(x-.106),.044,.013);
        relief -= .0075*peak(y-.036-.58*x,.013)*front;
        relief -= .0035*peak(y+.012-.72*x,.012)*front*smooth((x-.025)/.03);
      } else {
        const centre=smooth(x/.016);
        const lats=band(y-.53*x,.14,.401,.088)*smooth((x-.008-.3*(y-.19))/.046)*
          smooth((.48-y+.11*x)/.074)*back**.38;
        muscle('back',lats,.027,(x-.34*(y-.24))*7);
        const traps=band(y,.31,.607,.089)*smooth((.131-Math.abs(y-.51)*.59-x)/.044)*centre;
        muscle('back',traps,.018,(y-.5+.65*x)*6);
        // Scapular borders and posterior deltoid blend into the lat below the arm.
        relief += .005*oval(x-.134,y-.425+.36*(x-.12),.03,.058);
        relief -= .0035*oval(x-.084,y-.428-.65*(x-.084),.029,.011);
        relief += .011*oval(x-.118,y-.472,.057,.032);
        relief += .006*oval(x-.085,y-.433+.38*x,.057,.019);
        relief -= .009*peak(x,.013)*band(y,.08,.593,.045);
        relief -= .0055*peak(x,.011)*band(y,-.085,.08,.03);
        muscle('lowback',oval(x-.034,y-.224,.027,.123),.015,x*10);
        muscle('glutes',oval(x-.078,y+.003-.14*x,.081,.078)*back**.48,.026,(y+.34*x)*7);
        relief -= .0065*peak(y+.078-.12*x,.012)*back*smooth((x-.018)/.02);
      }
    } else if (profile===leg) {
      const thigh=band(y-.027*out,-.406,-.038,.098);
      const outer=peak(out-.79-.25*(y+.25),.32)*smooth((cos+.17)/.43);
      const inner=oval(out+.54,y+.328,.36,.068)*front;
      muscle('quads',thigh*front**6,.022,out*.94+.45*y);
      muscle('quads',thigh*outer,.013,out+.65*y);
      muscle('quads',inner,.018,out-.61*y);
      muscle('hams',band(y,-.405,-.039,.089)*back**.7*(.72+.28*peak(Math.abs(out)-.53,.25)),.016,out-.6*y);
      relief -= .006*peak(out-.46+.53*(y+.255),.115)*thigh*front;
      relief -= .0045*peak(out+.41-.45*(y+.21),.125)*thigh*front;
      relief -= .006*peak(y+.052+.04*out,.016)*back;
      relief += .004*oval(out+.44,y+.382,.31,.038)*front;
      relief += .01*peak(y+.433,.024)*front**6;
      relief += .006*peak(y+.428,.023)*Math.abs(out)**5;
      relief -= .004*peak(y+.428,.025)*back;
      const calf=peak(out+.4,.48)*peak(y+.578,.091)+peak(out-.54,.54)*peak(y+.561,.082);
      muscle('calves',calf*back**.37,.018,out+.48*y);
      relief -= .0035*peak(out+.06,.11)*back*band(y,-.72,-.48,.07);
      relief += .006*peak(out-.19,.31)*front*band(y,-.81,-.463,.091);
      relief += .005*back**6*peak(y+.732,.094);
    } else {
      muscle('shoulders',peak(y+.015,.076)*smooth((out+.91)/.7),.015,out+cos*.68);
      muscle('biceps',oval(out+.09,y+.16,.73,.088)*front,.018,out-.69*y);
      muscle('triceps',back**.58*peak(y+.141,.102)*(.76+.24*peak(out-.5,.3)),.018,out+.68*y);
      relief += .005*oval(out-.58,y+.024,.34,.061);
      relief -= .0045*peak(out-.63,.15)*front*peak(y+.145,.084);
      relief -= .0055*peak(y+.083-.021*out,.012)*Math.max(0,out);
      relief += .003*peak(y+.29,.017)*front*Math.abs(out);
      relief += .008*peak(y+.284,.018)*back**5;
      relief += .007*oval(out-.56,y+.36,.37,.073)*front;
      relief += .004*oval(out+.55,y+.378,.26,.064);
      relief -= .004*peak(out+.04,.16)*front*band(y,-.49,-.31,.06);
      relief += .003*peak(out-.33-.75*(y+.5),.12)*front*peak(y+.45,.09);
    }
    const mix = smooth((strength-.055)/.63);
    tint -= .28*peak(strength-.13,.105) + Math.min(.32, Math.max(0, -relief*30));
    tint += .06*smooth((strength-.38)/.48);
    tint = Math.max(.48, Math.min(1.08, tint));
    return {relief,key,mix,tint,u:.5+.43*Math.sin(u*1.54),v:.5+.45*Math.sin(v*4)};
  }

  // A bend is localized to a narrow strip around each joint. Spherical
  // interpolation preserves radius when elbows or knees flex deeply.
  function surface(name,parent,curve,side,bends,rows,cols) {
    if (coarse) { rows=Math.floor(rows*.78); cols=Math.floor(cols*.75); }
    const geo=new T.BufferGeometry(), count=(rows+1)*cols;
    const pos=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
    const colors=new T.BufferAttribute(new Float32Array(count*3),3);
    const uv=new T.BufferAttribute(new Float32Array(count*2),2);
    const indices=[], keys=[], weights=new Float32Array(count), tints=new Float32Array(count);
    const rings=[], swell=new Float32Array(count);
    for (let j=0;j<=rows;j++) {
      const y=curve[0][0]+(curve[curve.length-1][0]-curve[0][0])*j/rows;
      const width=section(curve,y,1), depth=section(curve,y,2), z=section(curve,y,3);
      rings.push(bends.map(([joint,pivot,radius,dir])=>({joint,pivot,t:smooth(.5+dir*(y-pivot)/radius*.5)})));
      for(let i=0;i<cols;i++) {
        const a=i*2*Math.PI/cols, sin=Math.sin(a),cos=Math.cos(a);
        const f=sculpt(curve,y,sin,cos,width,side);
        const ix=j*cols+i;
        pos.setXYZ(ix,(width+f.relief)*sin,y,z+(depth+f.relief)*cos);
        uv.setXY(ix,f.u,f.v);
        keys.push(f.key);
        // The muscle belly moves with the joint, leaving the ends of the limb fixed.
        if(curve===arm)swell[ix]=peak(y+.16,.075)*(.007* Math.max(0,cos)**3-.002*Math.max(0,-cos)**3);
        if(curve===leg)swell[ix]=peak(y+.225,.115)*(.006*Math.max(0,-cos)-.002*Math.max(0,cos));
        weights[ix]=f.mix;
        tints[ix]=f.tint;
        if(j<rows) {
          const next=j*cols+(i+1)%cols;
          indices.push(ix,next,ix+cols,next,next+cols,ix+cols);
        }
      }
    }
    geo.setIndex(indices);
    geo.setAttribute('position',pos);
    geo.setAttribute('color',colors);
    geo.setAttribute('uv',uv);
    const bind=pos.array.slice();
    const mesh=new T.Mesh(geo,surfaceMat);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.name=name;
    mesh.frustumCulled=false;
    parent.add(mesh);
    const q=new T.Quaternion(), p=new T.Vector3(), shift=new T.Vector3(), color=new T.Color();
    const last=bends.map(()=>new T.Quaternion(0,0,0,0));
    function update() {
      // The mesh inherits the proximal transform. Rebuild only on local flexion.
      if (bends.every(([joint],i)=>last[i].equals(joint.quaternion))) return;
      bends.forEach(([joint],i)=>last[i].copy(joint.quaternion));
      const flex=1-Math.abs(bends[0][0].quaternion.w)**2;
      for(let j=0;j<=rows;j++) {
        q.identity();
        shift.set(0,0,0);
        for(const {joint,pivot,t} of rings[j]) {
          if (!t) continue;
          const turn=partial.identity().slerp(joint.quaternion,t);
          p.set(0,-pivot,0).applyQuaternion(turn);
          p.y+=pivot;
          shift.add(p.applyQuaternion(q));
          q.multiply(turn);
        }
        for(let i=j*cols;i<(j+1)*cols;i++) {
          p.fromArray(bind,i*3);
          if(swell[i])p.z+=swell[i]*flex*(p.z>=0?1:-1);
          p.applyQuaternion(q).add(shift);
          pos.setXYZ(i,p.x,p.y,p.z);
        }
      }
      pos.needsUpdate=true;
      geo.computeVertexNormals();
      geo.boundingSphere=null;
    }
    function paint() {
      for(let i=0;i<count;i++) {
        const m=muscleMaterials[keys[i]];
        const r=m?.userData?.r||0;
        color.copy(neutral);
        if(m && r===2) {
          const w=Math.pow(weights[i],.72);
          color.lerp(m.color,w).multiplyScalar(tints[i]+(1-tints[i])*.22*w);
        } else if(m && r===1) {
          const w=weights[i]*.72;
          color.lerp(m.color,w).multiplyScalar(tints[i]+(1-tints[i])*.15*w);
        } else if(m && r===3) {
          const w=Math.pow(weights[i],.62);
          color.lerp(m.color,w).multiplyScalar(tints[i]+(1-tints[i])*.24*w);
        } else {
          color.multiplyScalar(tints[i]);
        }
        colors.setXYZ(i,color.r,color.g,color.b);
      }
      colors.needsUpdate=true;
    }
    surfaces.push({mesh,update,paint,pick:i=>weights[i]>.12 ? keys[i] : null});
  }
  const partial = new T.Quaternion();
  surface('Torso',joints.root,torso,1,[[joints.spine,.1,.095,1],[joints.chest,.3,.112,1]],104,96);
  for (const [side,sign] of [['l',1],['r',-1]]) {
    surface(side+' leg',joints[side+'Hip'],leg,sign,[[joints[side+'Knee'],-.43,.101,-1]],100,52);
    surface(side+' arm',joints[side+'Sh'],arm,sign,[[joints[side+'El'],-.29,.078,-1]],82,48);
  }
  const meshes=surfaces.map(s=>s.mesh);
  return {
    show(visible) { for(const mesh of meshes) mesh.visible=visible; },
    paint() { for (const s of surfaces) s.paint(); },
    update() { for (const s of surfaces) s.update(); },
    hit(raycaster) {
      const hit=raycaster.intersectObjects(meshes,false)[0];
      if(!hit) return null;
      return surfaces[meshes.indexOf(hit.object)].pick(hit.face.a);
    }
  };
};
