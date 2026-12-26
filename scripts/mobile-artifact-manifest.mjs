import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {stat,readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {resolveNativeRelease} from './mobile-release-version.mjs';

const BUNDLE_ID='com.insidegreyroom.game';
export async function makeArtifactManifest({platform,artifact,internalVersion,sourceCommit,env={},artifactKind}){
 if(!['ios','android'].includes(platform))throw new Error('Unknown native artifact platform');
 if(!/^[a-f0-9]{40}$/.test(sourceCommit))throw new Error('Expected a full source commit SHA');
 const kind=artifactKind??(platform==='ios'?'ipa':'aab');
 const allowed=platform==='ios'?['ipa']:['aab','unsigned-aab','debug-apk'];
 if(!allowed.includes(kind))throw new Error('Unexpected artifact kind for native platform');
 const ext=kind==='debug-apk'?'.apk':platform==='ios'?'.ipa':'.aab';
 if(path.extname(artifact)!==ext)throw new Error('Unexpected store artifact extension');
 const info=await stat(artifact);
 if(!info.isFile()||!info.size)throw new Error('Missing or empty native artifact');
 const release=resolveNativeRelease(internalVersion,platform,env);
 const hash=createHash('sha256');
 for await(const chunk of createReadStream(artifact))hash.update(chunk);
 return Object.freeze({platform,artifactKind:kind,bundleId:BUNDLE_ID,internalVersion:release.internalVersion,
  marketingVersion:release.marketingVersion,build:release.build,sourceCommit,
  artifact:path.basename(artifact),bytes:info.size,sha256:hash.digest('hex')});
}
async function main(){
 const [platform,artifact,output,artifactKind]=process.argv.slice(2);
 if(!platform||!artifact||!output)throw new Error('Usage: mobile-artifact-manifest.mjs ios|android artifact output.json [ipa|aab|unsigned-aab|debug-apk]');
 const actual=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 if(process.env.GITHUB_SHA&&process.env.GITHUB_SHA!==actual)throw new Error('Checked-out source does not match the workflow commit');
 const pkg=JSON.parse(await readFile('package.json','utf8'));
 const meta=await makeArtifactManifest({platform,artifact,internalVersion:pkg.version,sourceCommit:actual,env:process.env,artifactKind});
 await mkdir(path.dirname(output),{recursive:true});
 await writeFile(output,JSON.stringify(meta,null,2)+'\n');
 console.log('Release artifact verified for '+meta.platform+' / '+meta.marketingVersion+' ('+meta.build+') / '+meta.sourceCommit.slice(0,12));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.message);process.exitCode=1});
