import * as T from 'three';

// One connected surface avoids the separated tubes of the old procedural hairstyle.
export function makeHair(parent: T.Object3D) {
  const profile = new T.CatmullRomCurve3([
    new T.Vector3(.003,1.96,.006),
    new T.Vector3(.12,1.929,.12),
    new T.Vector3(.218,1.82,.205),
    new T.Vector3(.254,1.65,.224),
    new T.Vector3(.244,1.43,.243),
    new T.Vector3(.291,1.24,.255),
    new T.Vector3(.257,1.06,.266),
    new T.Vector3(.24,.94,.245),
  ]);
  const around=100, down=64, positions:number[]=[], colors:number[]=[], indices:number[]=[];
  const dark=new T.Color(0xb7a593), light=new T.Color(0xeee1ce);
  for(let i=0;i<=down;i++){
    const t=i/down,p=profile.getPoint(t);
    for(let j=0;j<=around;j++){
      const a=.61+j/around*(Math.PI*2-1.22);
      const wave=Math.sin(a*3.2+t*12)*.032*Math.sin(Math.PI*t);
      const ripples=.0035*Math.sin(a*24+t*4)*Math.sin(Math.PI*t);
      const x=Math.sin(a)*(p.x+wave+ripples);
      const z=Math.cos(a)*(p.z+wave+ripples)-.018*t;
      const y=p.y+.032*Math.sin(a*7+.8)*t**7;
      positions.push(x,y,z);
      // Broad painted tones with very fine fiber variation, never bright strand outlines.
      const pigment=.66+.09*Math.sin(a*7+t*1.4)+.035*Math.sin(a*74+t*2);
      const c=dark.clone().lerp(light,pigment);
      colors.push(c.r,c.g,c.b);
      if(i<down&&j<around){
        const k=i*(around+1)+j;
        indices.push(k,k+1,k+around+1,k+1,k+around+2,k+around+1);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,side:T.DoubleSide});
  parent.add(new T.Mesh(geometry,surface));
}
