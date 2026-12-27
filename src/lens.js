import * as T from 'three';

// Separate focus planes keep bright points outside the windows out of the
// player's aiming plane. The balls, cue, near rail and overlays are always
// rendered at the original resolution and cannot bleed into the background.
export class TableLens{
  constructor(){
    this.viewProjection=new T.Matrix4();
    this.previous=new T.Matrix4();
    this.page=null;
  }
  create(scene){
    const buffer=this.buffer=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
    buffer.texture.generateMipmaps=true;
    buffer.texture.minFilter=T.LinearMipmapLinearFilter;
    // Blur once per change of camera, not at full device resolution on
    // every frame of a stroke. Both intermediate targets use linear light.
    this.focus=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
    this.filter=new T.Scene();
    const quad=new T.PlaneGeometry(2,2);
    this.disc=new T.Mesh(quad,new T.ShaderMaterial({
      uniforms:{room:{value:buffer.texture},radius:{value:new T.Vector2()}},
      depthTest:false,depthWrite:false,
      vertexShader:`
        varying vec2 st;
        void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
      `,
      fragmentShader:`
        uniform sampler2D room;
        uniform vec2 radius;
        varying vec2 st;
        void main(){
          vec3 sum=vec3(0.);
          float total=0.;
          // Golden-angle disc in linear light; retain a luminous edge on lamps.
          vec2 p=vec2(0.,1.);
          for(int i=0;i<16;i++){
            p=mat2(-.73737,.67549,-.67549,-.73737)*p;
            vec2 at=st+p*radius*sqrt((float(i)+.5)/16.);
            vec3 c=textureLod(room,at,.9).rgb;
            float peak=max(c.r,max(c.g,c.b));
            float weight=1.+1.35*smoothstep(.35,.92,peak);
            sum+=c*weight;total+=weight;
          }
          vec3 col=sum/total;
          float bright=smoothstep(.14,.75,max(col.r,max(col.g,col.b)));
          vec2 corner=st-.5;
          col*=.79+.15*bright-.41*dot(corner,corner);
          gl_FragColor=linearToOutputTexel(vec4(col,1.));
        }`}));
    this.disc.frustumCulled=false;this.filter.add(this.disc);
    const page=this.page=new T.Mesh(quad,new T.ShaderMaterial({
      uniforms:{image:{value:this.focus.texture}},depthTest:false,depthWrite:false,
      vertexShader:this.disc.material.vertexShader,
      fragmentShader:`uniform sampler2D image;varying vec2 st;
        void main(){gl_FragColor=linearToOutputTexel(texture2D(image,st));}`
    }));
    page.renderOrder=-100;page.frustumCulled=false;page.visible=false;scene.add(page);
  }
  render(view,t){
    const {renderer,scene,camera,real}=view;
    if(this.disabled||(!view.closeUp&&!view.detail&&(view.mode!=='cue'||view.gaze.wide)))return renderer.render(scene,camera);
    const room=real?view.loft.root:view.classic;
    const floor=t.floor;
    const bar=view.visit?.bar&&view.loft?.bar,prior=bar?.parent;
    const visible=t.root.visible,background=scene.background;
    const old=renderer.getRenderTarget();
    try{
      if(!this.page)this.create(scene);
      if(bar){
        // Keep the animated face sharp and exclude it from the cached
        // background. Copy the parent transform without rounding the rig.
        prior.updateWorldMatrix(true,false);
        const stage=this.stage??=new T.Group();
        stage.matrixAutoUpdate=false;stage.matrix.copy(prior.matrixWorld);
        stage.matrixWorldNeedsUpdate=true;stage.add(bar);stage.visible=false;
        scene.add(stage);
      }
      const v=this.viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      const ratio=Math.min(1,800/Math.max(view.width,view.height));
      const w=Math.ceil(view.width*ratio),h=Math.ceil(view.height*ratio);
      if(this.buffer.width!==w||this.buffer.height!==h||this.lastRoom!==room||
          this.lastTable!==t||!this.previous.equals(v)){
        this.buffer.setSize(w,h);
        t.root.visible=false;
        // Room and floor are in the same pass so furniture stays on the floor.
        scene.add(floor);
        renderer.setRenderTarget(this.buffer);
        renderer.render(scene,camera);
        t.root.add(floor);
        this.focus.setSize(w,h);
        const blur=T.MathUtils.clamp(36/camera.fov,.62,1.72)*.0058;
        this.disc.material.uniforms.radius.value.set(blur/camera.aspect,blur);
        renderer.setRenderTarget(this.focus);
        renderer.render(this.filter,camera);
        renderer.setRenderTarget(old);
        this.previous.copy(v);this.lastRoom=room;this.lastTable=t;
      }
      if(bar)this.stage.visible=true;
      room.visible=false;this.page.visible=true;floor.visible=false;
      t.root.visible=visible;scene.background=null;
      renderer.render(scene,camera);
    }catch(e){
      this.disabled=true;
      console.warn('景深已关闭',e.message);
    }finally{
      if(bar&&this.stage){prior.add(bar);scene.remove(this.stage);}
      if(floor.parent!==t.root)t.root.add(floor);
      if(this.page)this.page.visible=false;
      t.root.visible=visible;room.visible=true;floor.visible=true;scene.background=background;
      renderer.setRenderTarget(old);
    }
    if(this.disabled)renderer.render(scene,camera);
  }
}
