import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {makeArtifactManifest} from './mobile-artifact-manifest.mjs';
const dir=await mkdtemp(path.join(tmpdir(),'igr-artifact-qa-'));
try{
 const bytes=Buffer.from('synthetic artifact bytes, not a real signed binary');
 const ipa=path.join(dir,'InsideGreyRoom.ipa'),aab=path.join(dir,'app-release.aab'),apk=path.join(dir,'app-debug.apk');
 await Promise.all([writeFile(ipa,bytes),writeFile(aab,bytes),writeFile(apk,bytes)]);
 const common={internalVersion:'12.11.0',sourceCommit:'a'.repeat(40),env:{IGR_STORE_VERSION:'1.0.0',IGR_STORE_BUILD:'121101'}};
 const [i,a]=await Promise.all([makeArtifactManifest({...common,platform:'ios',artifact:ipa}),makeArtifactManifest({...common,platform:'android',artifact:aab})]);
 const debug=await makeArtifactManifest({...common,platform:'android',artifact:apk,artifactKind:'debug-apk'});
 const unsigned=await makeArtifactManifest({...common,platform:'android',artifact:aab,artifactKind:'unsigned-aab'});
 assert.equal(debug.artifactKind,'debug-apk');assert.equal(unsigned.artifactKind,'unsigned-aab');
 assert.equal(i.artifactKind,'ipa');assert.equal(a.artifactKind,'aab');
 for(const meta of [i,a,debug,unsigned]){
  assert.equal(meta.bundleId,'com.insidegreyroom.game');assert.equal(meta.build,121101);assert.equal(meta.marketingVersion,'1.0.0');
  assert.equal(meta.sourceCommit,common.sourceCommit);assert.equal(meta.bytes,bytes.length);
  assert.equal(meta.sha256,createHash('sha256').update(bytes).digest('hex'));assert(!meta.artifact.includes('/'));
 }
 await assert.rejects(makeArtifactManifest({...common,platform:'ios',artifact:aab}));
 await assert.rejects(makeArtifactManifest({...common,platform:'android',artifact:apk}));
 await assert.rejects(makeArtifactManifest({...common,platform:'ios',artifact:apk,artifactKind:'debug-apk'}));
 await assert.rejects(makeArtifactManifest({...common,platform:'ios',artifact:ipa,sourceCommit:'fake'}));
 await assert.rejects(makeArtifactManifest({...common,platform:'ios',artifact:path.join(dir,'missing.ipa')}));
 const empty=path.join(dir,'empty.ipa');await writeFile(empty,'');await assert.rejects(makeArtifactManifest({...common,platform:'ios',artifact:empty}));
 console.log('PASS mobile artifact manifest: shared version, exact commit, SHA-256, size, platform and invalid inputs');
}finally{await rm(dir,{recursive:true,force:true})}
