// ลำแสงจันทร์นำทางตอนกลางคืน: ส่องลงตรงจุดหมายและกลางทาง เห็นจากไกล (แทนป้ายที่มืดเกิน) · uK = ความมืดของคืน
import * as THREE from 'three';
import { height } from './world.js';
const D = new THREE.Vector3(-.35, .75, -.56).normalize(); // ทิศพระจันทร์ใน sky.js
export function makeMoon({ scene, noReflect }) { const u = { uK: { value: 0 } }, g = new THREE.Group(); g.visible = false; scene.add(g); noReflect?.push(g);
  const beam = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 vN,vV;varying float vY;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-m.xyz;vY=uv.y;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float uK;varying vec3 vN,vV;varying float vY;void main(){float f=abs(dot(normalize(vN),normalize(vV))),d=length(vV);gl_FragColor=vec4(vec3(.60,.76,1.)*.15*uK*f*f*smoothstep(0.,.10,vY)*pow(1.-vY,1.3)*smoothstep(1.5,6.,d),1.);}' });
  const pool = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -20, vertexShader: 'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float uK;varying vec2 vU;void main(){float r=length(vU)+.09*sin(vU.x*9.)*sin(vU.y*7.+1.);gl_FragColor=vec4(vec3(.8,1.05,1.5)*2.4*uK*smoothstep(1.,.35,r),1.);}' }); // คูณสีพื้นเดิม = พื้นสว่างขึ้นเอง ไม่ใช่แผ่นสีทับ
  return { night(k) { u.uK.value = k; g.visible = k > .02 && g.children.length > 0; }, set(spots) { for (const c of [...g.children]) { c.geometry.dispose(); c.removeFromParent(); }
    for (const [x, z, r] of spots) { const y = height(x, z), H = 15, c = new THREE.CylinderGeometry(r * .75, r, H, 28, 1, true), m = new THREE.Mesh(c, beam); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), D); m.position.set(x, y, z).addScaledVector(D, H / 2 - .3); g.add(m);
      const p = new THREE.PlaneGeometry(r * 3.4, r * 3.4, 18, 18); p.rotateX(-Math.PI / 2); p.translate(x, 0, z); const P = p.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, height(P.getX(i), P.getZ(i)) + .03); g.add(new THREE.Mesh(p, pool)); } } }; }
