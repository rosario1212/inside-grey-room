import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { resolveNativeRelease } from './mobile-release-version.mjs';

const root=process.cwd();
const manifestPath=path.join(root,'android','app','src','main','AndroidManifest.xml');
const variablesPath=path.join(root,'android','variables.gradle');
const appGradlePath=path.join(root,'android','app','build.gradle');
const iconSource=path.join(root,'assets','icon-master-v14.jpg');
const iconDir=path.join(root,'android','app','src','main','res','drawable-nodpi');
const iconTarget=path.join(iconDir,'igr_icon_v14.jpg');
const pkg=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
// ANDROID_VERSION_NAME and ANDROID_VERSION_CODE can override the shared store release profile.
const release=resolveNativeRelease(pkg.version,'android');
const versionName=release.marketingVersion;
const versionCode=release.build;

await mkdir(iconDir,{recursive:true});
await copyFile(iconSource,iconTarget);

let manifest=await readFile(manifestPath,'utf8');
const permissions=[
  '<uses-permission android:name="android.permission.CAMERA" />',
  '<uses-permission android:name="android.permission.RECORD_AUDIO" />',
  '<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />'
];
for(const p of permissions){if(!manifest.includes(p))manifest=manifest.replace(/<manifest([^>]*)>/,`<manifest$1>\n    ${p}`)}
// Capacitor templates may already contain allowBackup="true". Replace any existing
// value, not just missing attributes. Exclude all credential/device-protected
// storage domains from Android 12+ cloud backup and device transfer as well.
const application=manifest.match(/<application\b[^>]*>/g);
if(!application||application.length!==1)throw new Error('Expected one Android application element');
let appTag=application[0];
for(const [key,value] of Object.entries({
  'usesCleartextTraffic':'false',
  'allowBackup':'false',
  'fullBackupContent':'false',
  'dataExtractionRules':'@xml/igr_data_extraction_rules'
})){
  const attr=new RegExp('\\s+android:'+key+'\\s*=\\s*(?:"[^"]*"|\'[^\']*\')','g');
  appTag=appTag.replace(attr,'').replace('<application',`<application android:${key}="${value}"`);
}
manifest=manifest.replace(application[0],()=>appTag);
const xmlDir=path.join(root,'android','app','src','main','res','xml');
await mkdir(xmlDir,{recursive:true});
const domains=['root','file','database','sharedpref','external','device_root','device_file','device_database','device_sharedpref'];
const exclusions=domains.map(domain=>`        <exclude domain="${domain}" path="." />`).join('\n');
await writeFile(path.join(xmlDir,'igr_data_extraction_rules.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules>\n    <cloud-backup>\n${exclusions}\n    </cloud-backup>\n    <device-transfer>\n${exclusions}\n    </device-transfer>\n</data-extraction-rules>\n`);
if(/android:icon="[^"]*"/.test(manifest))manifest=manifest.replace(/android:icon="[^"]*"/,'android:icon="@drawable/igr_icon_v14"');
else manifest=manifest.replace('<application','<application android:icon="@drawable/igr_icon_v14"');
if(/android:roundIcon="[^"]*"/.test(manifest))manifest=manifest.replace(/android:roundIcon="[^"]*"/,'android:roundIcon="@drawable/igr_icon_v14"');
else manifest=manifest.replace('<application','<application android:roundIcon="@drawable/igr_icon_v14"');
manifest=manifest.replace(/android:configChanges="([^"]*)"/g,(all,value)=>value.split('|').includes('density')?all:`android:configChanges="${value}|density"`);
await writeFile(manifestPath,manifest);

let variables=await readFile(variablesPath,'utf8');
variables=variables
  .replace(/minSdkVersion\s*=\s*\d+/,'minSdkVersion = 24')
  .replace(/compileSdkVersion\s*=\s*\d+/,'compileSdkVersion = 36')
  .replace(/targetSdkVersion\s*=\s*\d+/,'targetSdkVersion = 36');
await writeFile(variablesPath,variables);

let appGradle=await readFile(appGradlePath,'utf8');
appGradle=appGradle
  .replace(/versionCode\s*(?:=\s*)?\d+/,`versionCode ${versionCode}`)
  .replace(/versionName\s*(?:=\s*)?["'][^"']*["']/,`versionName "${versionName}"`);
await writeFile(appGradlePath,appGradle);

console.log(`Android hardened for Play Store: API 36, camera/mic permissions, cleartext and backups disabled, cloud/transfer exclusions, v14 app icon installed, version ${versionName} (${versionCode}).`);
