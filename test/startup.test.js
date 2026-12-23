import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group} from 'three';
import {unpackPCM} from '../src/audio.js';
import {makeBed} from '../src/game.js';
import {materials} from '../src/materials.js';
import {makeTable} from '../src/table.js';

test('the self-contained page starts the game before its lossless audio payload',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const source=readFileSync(new URL('../src/foley.wav',import.meta.url)).subarray(44);
  const data=html.match(/<script id="foley" type="application\/octet-stream">([^<]+)<\/script>/);
  assert.ok(data&&html.indexOf('<script>')>=0&&data.index>html.indexOf('</script>'));
  assert.ok(data[1].length<source.toString('base64').length);
  const restored=unpackPCM(data[1]);
  assert.deepEqual(Buffer.from(restored.buffer,restored.byteOffset,restored.byteLength),source);
});

test('shared table meshes keep six distinct pockets and create number labels only for eight-ball',t=>{
  const canvases=[];
  globalThis.document={createElement(){
    const canvas={getContext:()=>({fillRect(){},fillText(){}})};
    canvases.push(canvas);
    return canvas;
  }};
  t.after(()=>{delete globalThis.document;});
  for(const mode of ['snooker','eight']){
    const bed=makeBed(mode),table=new Group();
    makeTable(table,bed,materials(bed));
    const nets=table.children.filter(o=>o.material?.isMeshLambertMaterial);
    assert.equal(nets.length,6);
    assert.equal(new Set(nets.map(o=>o.geometry)).size,2);
    for(const [i,net] of nets.entries()){
      const {x,z}=bed.pockets[i];
      assert.equal(net.position.x,x);
      assert.equal(net.position.z,z);
      net.geometry.computeBoundingBox();
      const box=net.geometry.boundingBox;
      assert.ok(box.min.y<-.19&&box.max.y<.003);
    }
    assert.equal(canvases.filter(c=>c.width===1024&&c.height===1024).length,mode==='eight'?1:0);
  }
});
