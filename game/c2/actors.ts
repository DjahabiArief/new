import * as T from 'three';
import frames from './frames.json';
import girlIdleUrl from './assets/gaellry-idle.webp';
import dogIdleUrl from './assets/groot-idle.webp';
import girlWalkUrl from './assets/gaellry-walk.webp';
import dogWalkUrl from './assets/groot-walk.webp';
import togetherUrl from './assets/together.webp';
import helperUrl from './assets/gardener.webp';

type Name=keyof typeof frames;
type Sheet={texture:T.Texture;image:HTMLImageElement;name:Name};
type Visual=T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>;
type Actor={root:T.Group;body:T.Group;head:T.Group;legs:T.Group[];arms:T.Group[];tail:T.Group;paws:T.Group[];visual:Visual;idle:Sheet;walk:Sheet;height:number;direction:number;lastPosition:T.Vector3};
const addGroup=(parent:T.Object3D,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};

function selectFrame(mesh:Visual,sheet:Sheet,frame:number,height:number){
 const meta=frames[sheet.name], [x,y,w,h]=meta.frames[frame], [width,totalHeight]=meta.size;
 sheet.texture.repeat.set(w/width,h/totalHeight);
 sheet.texture.offset.set(x/width,1-(y+h)/totalHeight);
 if(mesh.material.map!==sheet.texture){mesh.material.map=sheet.texture;mesh.material.needsUpdate=true;}
 mesh.scale.set(height*w/h,height,1);mesh.position.y=height/2+.055;
}
function directionFor(actor:Actor,viewYaw:number){
 const delta=actor.root.rotation.y-viewYaw,c=Math.cos(delta),s=Math.sin(delta);
 const front=c>.12?true:c<-.12?false:actor.direction<2;
 const right=s>.14?true:s<-.14?false:actor.direction%2===0;
 return (front?0:2)+(right?0:1);
}
function portraitFrom(sheet:Sheet,kind:'girl'|'dog'|'helper'){
 const [x,y,w,h]=frames[sheet.name].frames[0];
 const size=h*(kind==='girl'?.35:kind==='dog'?.55:.29);
 const left=Math.max(x,Math.min(x+w-size,x+w*(kind==='girl'?.12:kind==='dog'?.47:.14)));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d')!;
 ctx.fillStyle='#f4e4ca';ctx.fillRect(0,0,256,256);
 ctx.drawImage(sheet.image,left,y,size,size,0,0,256,256);
 return canvas.toDataURL('image/png');
}
export async function loadIllustratedActors(){
 const loader=new T.TextureLoader();
 const defs:[Name,string][]=[['gaellry-idle',girlIdleUrl],['groot-idle',dogIdleUrl],['gaellry-walk',girlWalkUrl],['groot-walk',dogWalkUrl],['together',togetherUrl],['gardener',helperUrl]];
 const loaded=await Promise.all(defs.map(async([name,url])=>{
  const texture=await loader.loadAsync(url);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;
  return {name,texture,image:texture.image as HTMLImageElement};
 }));
 const sheets=Object.fromEntries(loaded.map(s=>[s.name,s])) as Record<Name,Sheet>;
 const plane=new T.PlaneGeometry(1,1);
 // Reject very low alpha outside the cutouts. Keep depth testing against the actual 3D world.
 const makeVisual=()=>new T.Mesh(plane,new T.MeshBasicMaterial({transparent:true,alphaTest:.15,depthWrite:true,side:T.DoubleSide,toneMapped:false}));
 function makeActor(parent:T.Object3D,kind:'girl'|'dog'):Actor{
  const root=addGroup(parent),body=addGroup(root),head=addGroup(body,0,kind==='girl'?1.44:.766,kind==='girl'?0:.36);
  const legs=[addGroup(root,-.114,.71),addGroup(root,.114,.71)],arms=[addGroup(body,-.275,1.32),addGroup(body,.275,1.32)];
  const tail=addGroup(root,0,.6,-.402),paws=[addGroup(root),addGroup(root),addGroup(root),addGroup(root)];
  const visual=makeVisual();root.add(visual);
  const idle=sheets[kind==='girl'?'gaellry-idle':'groot-idle'],walk=sheets[kind==='girl'?'gaellry-walk':'groot-walk'],height=kind==='girl'?2.13:1.12;
  selectFrame(visual,idle,kind==='girl'?0:1,height);
  return {root,body,head,legs,arms,tail,paws,visual,idle,walk,height,direction:kind==='girl'?0:1,lastPosition:new T.Vector3()};
 }
 let together:Visual,helperRoot:T.Group,helperVisual:Visual;
 return {
  portraits:{girl:portraitFrom(sheets['gaellry-idle'],'girl'),dog:portraitFrom(sheets['groot-idle'],'dog'),helper:portraitFrom(sheets.gardener,'helper')},
  makeGirl:(parent:T.Object3D)=>makeActor(parent,'girl'),makeDog:(parent:T.Object3D)=>makeActor(parent,'dog'),
  makeHelper(parent:T.Object3D){
   helperRoot=addGroup(parent,3.15,0,-.49);helperVisual=makeVisual();helperRoot.add(helperVisual);
   selectFrame(helperVisual,sheets.gardener,0,1.90);return helperRoot;
  },
  makeTogether(parent:T.Object3D){together=makeVisual();parent.add(together);together.visible=false;},
  update({camera,girl,dog,phase,steps,clock,now}:{camera:T.Camera;girl:Actor;dog:Actor;phase:string;steps:number;clock:number;now:number}){
   const pairMode=phase==='choice'||phase==='petting'||(phase==='release'&&clock<.18);
   for(const actor of [girl,dog]){
    const yaw=Math.atan2(camera.position.x-actor.root.position.x,camera.position.z-actor.root.position.z);
    actor.direction=directionFor(actor,yaw);
    const moving=actor===girl?steps!==0:phase==='greeting'&&actor.lastPosition.distanceToSquared(actor.root.position)>.000002;
    const gait=actor===girl?steps:now*.011,row=Math.sin(gait)>=0?0:1;
    selectFrame(actor.visual,moving?actor.walk:actor.idle,actor.direction+(moving?row*4:0),actor.height);
    actor.visual.rotation.y=yaw-actor.root.rotation.y;
    actor.visual.position.y+=moving?Math.abs(Math.sin(gait))*.014:Math.sin(now*.0017)*.003;
    actor.visual.visible=!pairMode;actor.lastPosition.copy(actor.root.position);
   }
   helperVisual.rotation.y=Math.atan2(camera.position.x-helperRoot.position.x,camera.position.z-helperRoot.position.z)-helperRoot.rotation.y;
   together.visible=pairMode;
   if(pairMode){
    const target=girl.root.position.clone().add(dog.root.position).multiplyScalar(.5);
    selectFrame(together,sheets.together,phase==='petting'?1:0,1.70);
    together.position.x=target.x;together.position.z=target.z;
    together.rotation.y=Math.atan2(camera.position.x-target.x,camera.position.z-target.z);
    together.scale.y*=1+Math.sin(now*.0022)*.0025;
   }
  },
 };
}
