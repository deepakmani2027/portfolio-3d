/* Code-generated Spider-Man: proper humanoid proportions, webbed red suit,
   blue side panels painted into the texture, lens eyes with black rims,
   chest emblem, splayed hands. Built standing, then hung from the right hand. */

export function createSpider(THREE, opts = {}) {
  const mobile = !!opts.mobile;
  const RAD = mobile ? 10 : 18;
  const HSEG = mobile ? 6 : 12;

  /* ---------------- textures ---------------- */
  function canvas(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return c;
  }

  function webLines(x, size, weight) {
    x.strokeStyle = 'rgba(8,4,10,.95)';
    x.lineWidth = weight;
    x.lineCap = 'round';
    const step = size / 8;
    for (let i = 0; i <= 8; i++) {
      x.beginPath();
      x.moveTo(i * step, 0);
      x.lineTo(i * step, size);
      x.stroke();
    }
    for (let j = 0; j <= 10; j++) {
      const py = j * (size / 10);
      x.beginPath();
      for (let px = 0; px <= size; px += 8) {
        const y = py + Math.sin((px / size) * Math.PI * 4) * (size / 100);
        px ? x.lineTo(px, y) : x.moveTo(px, y);
      }
      x.stroke();
    }
  }

  function shade(x, size) {
    const g = x.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, 'rgba(255,255,255,.12)');
    g.addColorStop(.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,.26)');
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);
  }

  /* torso: red front and back, blue panels at the sides (u = 0.25 and 0.75) */
  function torsoTexture() {
    const S = 512, c = canvas(S), x = c.getContext('2d');
    x.fillStyle = '#c8121f';
    x.fillRect(0, 0, S, S);
    [S * 0.25, S * 0.75].forEach((cx) => {
      const g = x.createLinearGradient(cx - S * 0.16, 0, cx + S * 0.16, 0);
      g.addColorStop(0, 'rgba(27,62,207,0)');
      g.addColorStop(.5, 'rgba(27,62,207,1)');
      g.addColorStop(1, 'rgba(27,62,207,0)');
      x.fillStyle = g;
      x.fillRect(cx - S * 0.16, 0, S * 0.32, S);
      x.fillRect(cx - S * 0.16 + S, 0, S * 0.32, S);
    });
    webLines(x, S, 4);
    shade(x, S);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  function limbTexture(base) {
    const S = 256, c = canvas(S), x = c.getContext('2d');
    x.fillStyle = base;
    x.fillRect(0, 0, S, S);
    webLines(x, S, 3);
    shade(x, S);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function maskTexture() {
    const S = 512, c = canvas(S), x = c.getContext('2d');
    x.fillStyle = '#c8121f';
    x.fillRect(0, 0, S, S);
    shade(x, S);
    x.strokeStyle = 'rgba(8,4,10,.9)';
    x.lineWidth = 4;
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      x.beginPath();
      x.moveTo(S / 2, 20);
      x.lineTo(S / 2 + Math.cos(a) * 800, 20 + Math.sin(a) * 800);
      x.stroke();
    }
    for (let r = 44; r < 620; r += 40) {
      x.beginPath();
      x.arc(S / 2, 20, r, 0, Math.PI * 2);
      x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function emblemTexture() {
    const S = 256, c = canvas(S), x = c.getContext('2d');
    x.clearRect(0, 0, S, S);
    x.fillStyle = '#0a0710';
    x.strokeStyle = '#0a0710';
    x.lineCap = 'round';
    x.beginPath();
    x.ellipse(128, 132, 15, 42, 0, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.ellipse(128, 76, 11, 14, 0, 0, Math.PI * 2);
    x.fill();
    x.lineWidth = 11;
    [[96, 58, 60, 30], [104, 92, 52, 74], [104, 124, 50, 120], [96, 152, 58, 178],
     [160, 58, 196, 30], [152, 92, 204, 74], [152, 124, 206, 120], [160, 152, 198, 178]]
      .forEach(([x1, y1, x2, y2]) => {
        x.beginPath();
        x.moveTo(x1, y1);
        x.lineTo((x1 + x2) / 2, y1 - 12);
        x.lineTo(x2, y2);
        x.stroke();
      });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* ---------------- materials ---------------- */
  const M = {
    torso: new THREE.MeshStandardMaterial({ map: torsoTexture(), roughness: .44, metalness: .16 }),
    red: new THREE.MeshStandardMaterial({ map: limbTexture('#c8121f'), roughness: .44, metalness: .16 }),
    blue: new THREE.MeshStandardMaterial({ map: limbTexture('#1b3ecf'), roughness: .46, metalness: .16 }),
    mask: new THREE.MeshStandardMaterial({ map: maskTexture(), roughness: .4, metalness: .14 }),
    ink: new THREE.MeshStandardMaterial({ color: 0x090510, roughness: .5, metalness: .05 }),
    lens: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xd8e6ff, emissiveIntensity: .5, roughness: .15 }),
    emblem: new THREE.MeshStandardMaterial({ map: emblemTexture(), transparent: true, roughness: .5 })
  };

  /* ---------------- geometry helpers ---------------- */
  function tapered(len, rTop, rBottom, mat, bulge = 0.07) {
    const geo = new THREE.CylinderGeometry(rTop, rBottom, len, RAD, HSEG, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = (pos.getY(i) + len / 2) / len;
      const s = 1 + bulge * Math.sin(Math.PI * t);
      pos.setX(i, pos.getX(i) * s);
      pos.setZ(i, pos.getZ(i) * s);
    }
    geo.translate(0, -len / 2, 0);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }

  function joint(parent, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  /* ---------------- body ---------------- */
  const figure = new THREE.Group();

  const HIP_Y = 0.94, SHOULDER_Y = 1.44, HEAD_Y = 1.63;

  // torso: a lathe body of revolution, flattened front to back
  const profile = [
    [0.000, 0.86], [0.115, 0.88], [0.145, 0.95], [0.132, 1.02],
    [0.126, 1.09], [0.140, 1.17], [0.162, 1.25], [0.174, 1.33],
    [0.168, 1.39], [0.140, 1.43], [0.090, 1.46], [0.045, 1.475], [0.000, 1.48]
  ].map(([r, y]) => new THREE.Vector2(r, y));

  const chestGeo = new THREE.LatheGeometry(profile, RAD * 2);
  chestGeo.scale(1.04, 1, 0.76);
  chestGeo.computeVertexNormals();
  figure.add(new THREE.Mesh(chestGeo, M.torso));

  // pelvis / trunks
  const pelvisGeo = new THREE.SphereGeometry(0.145, RAD, RAD);
  pelvisGeo.scale(1.05, 0.82, 0.8);
  const pelvis = new THREE.Mesh(pelvisGeo, M.blue);
  pelvis.position.y = 0.93;
  figure.add(pelvis);

  // chest emblem
  const emblem = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.27), M.emblem);
  emblem.position.set(0, 1.27, 0.138);
  emblem.rotation.x = -0.08;
  figure.add(emblem);

  // neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 0.075, RAD), M.red);
  neck.position.y = 1.50;
  figure.add(neck);

  /* ---------------- head ---------------- */
  const head = new THREE.Group();
  head.position.y = HEAD_Y;
  figure.add(head);

  const skullGeo = new THREE.SphereGeometry(0.115, RAD * 2, RAD * 2);
  skullGeo.scale(1, 1.13, 1.05);
  head.add(new THREE.Mesh(skullGeo, M.mask));

  function lensGeometry(scale) {
    const s = new THREE.Shape();
    s.moveTo(-0.50, 0.04);
    s.quadraticCurveTo(-0.16, 0.66, 0.40, 0.44);
    s.quadraticCurveTo(0.66, 0.10, 0.34, -0.34);
    s.quadraticCurveTo(-0.04, -0.62, -0.50, 0.04);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.010, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006,
      bevelSegments: 2, curveSegments: mobile ? 8 : 16
    });
    geo.scale(scale, scale, 1);
    return geo;
  }

  [-1, 1].forEach(side => {
    const rim = new THREE.Mesh(lensGeometry(0.124), M.ink);
    rim.scale.x = side;
    rim.position.set(side * 0.030, 0.012, 0.090);
    rim.rotation.set(-0.06, side * 0.34, side * -0.24);
    head.add(rim);

    const lens = new THREE.Mesh(lensGeometry(0.094), M.lens);
    lens.scale.x = side;
    lens.position.set(side * 0.031, 0.014, 0.100);
    lens.rotation.set(-0.06, side * 0.34, side * -0.24);
    head.add(lens);
  });

  /* ---------------- hands ---------------- */
  function buildHand(mat, splay) {
    const g = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.036, RAD, RAD), mat);
    palm.scale.set(1.2, 1.15, 0.6);
    g.add(palm);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0065, 0.052, mobile ? 5 : 8), mat);
      f.position.set(-0.024 + i * 0.017, -0.052, 0);
      f.rotation.z = (i - 1.5) * splay;
      g.add(f);
    }
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.007, 0.040, mobile ? 5 : 8), mat);
    thumb.position.set(0.034, -0.022, 0.008);
    thumb.rotation.z = -1.05;
    thumb.rotation.x = 0.3;
    g.add(thumb);
    return g;
  }

  /* ---------------- limbs ---------------- */
  function buildArm(side) {
    const shoulder = joint(figure, side * 0.165, SHOULDER_Y - 0.02, 0);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.056, RAD, RAD), M.red);
    cap.scale.set(1, 0.95, 1);
    shoulder.add(cap);
    const upper = tapered(0.28, 0.050, 0.040, M.blue);
    shoulder.add(upper);
    const elbow = joint(upper, 0, -0.28, 0);
    const fore = tapered(0.26, 0.040, 0.031, M.red);
    elbow.add(fore);
    const wrist = joint(fore, 0, -0.26, 0);
    const hand = buildHand(M.red, 0.26);
    hand.position.y = -0.035;
    wrist.add(hand);
    return { shoulder, upper, elbow, fore, wrist, hand };
  }

  function buildLeg(side) {
    const hip = joint(figure, side * 0.082, HIP_Y, 0);
    const thigh = tapered(0.42, 0.072, 0.052, M.blue);
    hip.add(thigh);
    const knee = joint(thigh, 0, -0.42, 0);
    const shin = tapered(0.40, 0.052, 0.036, M.blue);
    knee.add(shin);
    const ankle = joint(shin, 0, -0.40, 0);
    const footGeo = new THREE.BoxGeometry(0.060, 0.042, 0.130, 2, 2, 4);
    const fp = footGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const z = fp.getZ(i);
      if (z > 0.05) { fp.setX(i, fp.getX(i) * 0.78); fp.setY(i, fp.getY(i) * 0.72); }
    }
    footGeo.computeVertexNormals();
    const foot = new THREE.Mesh(footGeo, M.red);
    foot.position.set(0, -0.010, 0.040);
    ankle.add(foot);
    return { hip, thigh, knee, shin, ankle };
  }

  const armR = buildArm(1);
  const armL = buildArm(-1);
  const legR = buildLeg(1);
  const legL = buildLeg(-1);

  /* ---------------- pose: mid-leap, right hand on the web line ---------------- */
  armR.shoulder.rotation.set(0.05, 0, -2.55);   // up and slightly out
  armR.elbow.rotation.x = 0.12;
  armR.wrist.rotation.z = -0.18;

  armL.shoulder.rotation.set(-0.22, 0.10, 1.38); // out to the side, reaching
  armL.elbow.rotation.x = -0.42;
  armL.wrist.rotation.z = 0.45;

  legR.hip.rotation.set(-1.72, 0.10, 0.58);      // knee up and splayed
  legR.knee.rotation.x = 2.45;
  legR.ankle.rotation.x = 0.30;

  legL.hip.rotation.set(-1.32, -0.10, -0.58);
  legL.knee.rotation.x = 2.15;
  legL.ankle.rotation.x = 0.22;

  figure.rotation.x = 0.16;
  figure.rotation.y = -0.10;
  figure.updateMatrixWorld(true);

  /* hang the figure from the gripping hand */
  const grip = new THREE.Vector3();
  armR.wrist.getWorldPosition(grip);
  figure.position.sub(grip);
  figure.updateMatrixWorld(true);

  return { figure, joints: { armR, armL, legR, legL, head }, height: 1.75 };
}
