import * as T from 'three';
import faceUrl from './assets/gaellry-c.webp';

// A shared, authored color map replaces the older photographic projection.
// Both the live actor and dialog portrait use this exact material.
export async function loadFacePaint() {
  const image = new Image();
  image.src = faceUrl;
  await image.decode();
  return image;
}

export function makeFace(parent: T.Group, paint: HTMLImageElement) {
  const texture = new T.Texture(paint);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const geometry = new T.SphereGeometry(1, 80, 64);
  const vertices = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const bump = (x:number,y:number,cx:number,cy:number,w:number,h:number) =>
    Math.exp(-(((x-cx)/w)**2+((y-cy)/h)**2));
  for (let i=0;i<vertices.count;i++) {
    const x0=vertices.getX(i), y=vertices.getY(i), z=vertices.getZ(i);
    const jaw=1-.24*Math.max(0,-y)-.10*Math.max(0,y-.25);
    const x=x0*jaw, front=Math.max(0,z);
    // Continuous bridge, rounded tip, cheeks, upper lip and chin, all lit in 3D.
    const shape=.029*bump(x,y,0,-.04,.105,.30)
      +.041*bump(x,y,0,-.255,.145,.115)
      +.009*bump(Math.abs(x),y,.38,-.20,.24,.20)
      -.005*bump(Math.abs(x),y,.35,.12,.19,.12)
      +.013*bump(x,y,0,-.51,.28,.12)
      +.012*bump(x,y,0,-.78,.28,.14);
    vertices.setXYZ(i,x*.213,y*.275,.176*z+shape*front);
    uv.setXY(i,.5+x*.5,.5+y*.5);
  }
  geometry.computeVertexNormals();
  const face=new T.Mesh(geometry,new T.MeshStandardMaterial({map:texture,roughness:.84}));
  face.position.set(0,1.676,.032);
  parent.add(face);
}
