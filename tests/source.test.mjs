import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('high-detail ship model replaces the small stylized galleon', () => {
 assert.match(html, /<html lang="it">/);
 assert.match(html, /pinnace\.glb/);
 assert.match(html, /GLTFLoader/);
 assert.match(html, /OrbitControls/);
 assert.match(html, /id="reset"/);
 assert.match(html, /Creative Commons Zero/);
 assert.match(html, /function focusPoint/);
 assert.match(html, /function recalculateHome/);
 assert.match(html, /Ship Pinnace/);
 assert.doesNotMatch(html, /broadenHullSilhouette|furnishExistingDeck|galleon\.glb|R-LAB/);
 assert.doesNotMatch(html, /makeHull\(\)|makeRowingDeck\(\)|24 coppie di remi/);
 assert.doesNotMatch(html, /id="views"|id="sails"|id="oars"|id="rotate"|id="labels"/);
});

test('inline ES module has valid JavaScript syntax', () => {
 const match = html.match(/<script type="module">([\s\S]*?)<\/script>/);
 assert.ok(match, 'missing inline ES module');
 const dir = mkdtempSync(join(tmpdir(), 'nave-3d-test-'));
 try {
  const file = join(dir, 'viewer.mjs');
  writeFileSync(file, match[1]);
  const res = spawnSync(process.execPath, ['--check', file], { encoding:'utf8' });
  assert.equal(res.status, 0, res.stderr);
 } finally {
  rmSync(dir, { recursive:true, force:true });
 }
});

test('ruler uses world-space surface hits and a 1.5 metre D&D square', () => {
 assert.match(html, /id="measure" disabled aria-pressed="false"/);
 assert.match(html, /function measurementPoint/);
 assert.match(html, /distanceMetres\(measurePoints\[0\],measurePoints\[1\]\)/);
 assert.match(html, /metres\/DND_SQUARE_METRES/);
 assert.match(html, /activePointers\.size===1/);
 assert.match(html, /measureButton\.disabled=radiusButton\.disabled=!metricReady/);
});

test('stick figures use world coordinates, editable names/colors and local persistence', () => {
 assert.match(html, /id="tokens" disabled aria-pressed="false"/);
 assert.match(html, /function createToken/);
 assert.match(html, /function handleTokenTap/);
 assert.match(html, /dragToken\.token\.group\.position\.copy\(snapped\)/);
 assert.match(html, /localStorage\.setItem\(TOKEN_KEY/);
 assert.match(html, /restoreTokens\(\)/);
 assert.match(html, /controls\.enabled=false/);
});

test('restored figures can be dragged with the panel closed and show live movement', () => {
 assert.match(html, /if\(measuring\|\|placingToken\|\|event\.button!==0\|\|activePointers\.size\|\|dragToken\)return/);
 assert.match(html, /showMovementBetween\(dragToken\.origin,t\.group\.position\)/);
 assert.match(html, /id="token-movement" hidden/);
 assert.match(html, /showMovement\(\)/);
 assert.match(html, /hideMovement\(\)/);
});

test('bundled GLB is already at metric scale and preserves the documented ship dimensions', () => {
 const glb=readFileSync(new URL('../models/pinnace.glb',import.meta.url));
 assert.equal(glb.toString('ascii',0,4),'glTF');
 assert.equal(glb.readUInt32LE(4),2);
 assert.equal(glb.toString('ascii',16,20),'JSON');
 const json=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 const roots=json.scenes[json.scene??0].nodes;
 assert.equal(roots.length,7);
 for(const id of roots){
  const node=json.nodes[id];
  // This asset is exported directly in glTF world coordinates; fail if that changes.
  assert.ok(!node.matrix&&!node.translation&&!node.rotation&&!node.scale&&!node.children,'asset transform changed; re-audit metric bounds');
  for(const primitive of json.meshes[node.mesh].primitives){
   const position=json.accessors[primitive.attributes.POSITION];
   assert.ok(position.min&&position.max);
   for(let axis=0;axis<3;axis++){
    min[axis]=Math.min(min[axis],position.min[axis]);
    max[axis]=Math.max(max[axis],position.max[axis]);
   }
  }
 }
 const size=max.map((v,i)=>v-min[i]);
 assert.ok(Math.abs(size[0]-9.52657)<0.02,'unexpected width in metres');
 assert.ok(Math.abs(size[1]-32.57507)<0.02,'unexpected height in metres');
 assert.ok(Math.abs(size[2]-39.78897)<0.02,'unexpected length in metres');
 console.log('Verified GLB dimensions (width, height, length in metres):',size);
});

test('metric picking and compact figures share one world-space coordinate system', () => {
 assert.match(html, /const DND_SQUARE_METRES=1\.5/);
 assert.match(html, /metricReady=Math\.abs\(size\.x-9\.52657\)<\.05/);
 assert.match(html, /setFromObject\(ship,true\)/);
 assert.match(html, /function distanceMetres\(a,b\)\{return movementComponents\(a,b\)\.total;\}/);
 assert.match(html, /getNormalMatrix\(object\.matrixWorld\)/);
 assert.match(html, /surfaceNormal\.y>=\.65/);
 assert.match(html, /const TOKEN_BODY_SCALE=\.75/);
 assert.match(html, /body\.scale\.setScalar\(TOKEN_BODY_SCALE\)/);
 assert.match(html, /shipHit\(event,dragToken\.offsetX,dragToken\.offsetY\)/);
 assert.match(html, /id="token-close"/);
 assert.match(html, /persistTokens\(\);setTokenMode\(false\)/);
});

test('flight uses exact metric altitude, persistent positions and horizontal world plane', () => {
 assert.match(html, /id="altitude-up"/);
 assert.match(html, /id="altitude-down"/);
 assert.match(html, /id="altitude-land"/);
 assert.match(html, /id="altitude-input" type="number" min="0" max="300" step="0\.01"/);
 assert.match(html, /t\.group\.position\.y\+=rounded-t\.altitude/);
 assert.match(html, /flightPlane\.constant=-drag\.origin\.y/);
 assert.match(html, /altitude:t\.altitude/);
 assert.match(html, /landingRay\.intersectObject\(ship,true\)\.find\(isDeckSurface\)/);
});

test('movement snaps actual 3D positions, not just displayed values', () => {
 assert.match(html, /function snapFlight\(origin,target\)/);
 assert.match(html, /function snapDeck\(origin,target\)/);
 assert.match(html, /Math\.round\(raw\/DND_SQUARE_METRES\)/);
 assert.match(html, /Math\.abs\(error\)<=SNAP_TOLERANCE/);
 assert.match(html, /copy\(snapFlight\(dragToken\.origin,point\)\)/);
 assert.match(html, /const SNAP_TOLERANCE=\.003/);
});

test('movement includes horizontal and signed vertical displacement in 3D', () => {
 const source=html.match(/function movementComponents\(a,b\)\{[\s\S]*?\n\}/)?.[0];
 assert.ok(source);
 const components=new Function(source+'; return movementComponents;')();
 const origin={x:0,y:0,z:0};
 assert.deepEqual(components(origin,{x:6,y:4.5,z:0}),{horizontal:6,vertical:4.5,total:7.5});
 assert.deepEqual(components(origin,{x:0,y:-4.5,z:6}),{horizontal:6,vertical:-4.5,total:7.5});
 assert.deepEqual(components(origin,{x:0,y:1.5,z:0}),{horizontal:0,vertical:1.5,total:1.5});
 assert.deepEqual(components(origin,{x:0,y:0,z:0}),{horizontal:0,vertical:0,total:0});
 assert.deepEqual(components(origin,{x:3,y:12,z:4}),{horizontal:5,vertical:12,total:13});
 assert.match(html, /showMovementBetween\(origin,t\.group\.position,true\)/);
});

test('temporary ruler and spherical area share exact metric positions',()=>{
 assert.match(html,/id="radius-tool"/);
 assert.match(html,/measurePoints\[1\]=point;drawMeasurement\(\)/);
 assert.match(html,/measuring=false;measureComplete=true/);
 assert.match(html,/if\(measureComplete\)\{setMeasuring\(false\);return;\}/);
 assert.match(html,/areaShell\.scale\.setScalar\(metres\)/);
 assert.match(html,/distanceMetres\(a,t\.group\.position\)>metres/);
});
test('undo history tracks complete snapshots and invalidates redo',()=>{
 assert.match(html,/id="undo" disabled/);
 assert.match(html,/id="redo" disabled/);
 const source=html.match(/function recordSnapshot\(snapshot\)\{[\s\S]*?\n\}/)[0];
 const history=new Function('const HISTORY_LIMIT=100,undoStack=[],redoStack=["old"];let lastSnapshot="[]";'+source+';return {recordSnapshot,undoStack,redoStack,get:()=>lastSnapshot}')();
 history.recordSnapshot('[]');assert.equal(history.undoStack.length,0);
 history.recordSnapshot('[1]');history.recordSnapshot('[1]');history.recordSnapshot('[2]');
 assert.deepEqual(history.undoStack,['[]','[1]']);assert.deepEqual(history.redoStack,[]);assert.equal(history.get(),'[2]');
});
