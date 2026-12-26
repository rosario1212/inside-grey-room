// Keep store-facing release metadata independent from internal gameplay versions.
// The marketplace build code must be monotonically increased on each upload.
export const PUBLIC_MARKETING_VERSION='1.0.0';
const MAX_BUILD=2100000000;
export function resolveNativeRelease(internal,platform,env=process.env){
 if(!['ios','android'].includes(platform))throw new Error('Unknown native platform');
 const parts=String(internal).match(/^(\d+)\.(\d+)\.(\d+)$/);
 if(!parts)throw new Error('Invalid internal version: '+internal);
 const [major,minor,patch]=parts.slice(1).map(Number);
 if(!Number.isSafeInteger(major)||minor>99||patch>99)throw new Error('Internal version cannot produce a unique native build code');
 const platformVersion=platform==='ios'?env.IOS_MARKETING_VERSION:env.ANDROID_VERSION_NAME;
 const platformBuild=platform==='ios'?env.IOS_BUILD_NUMBER:env.ANDROID_VERSION_CODE;
 const marketingVersion=String(platformVersion??env.IGR_STORE_VERSION??PUBLIC_MARKETING_VERSION).trim();
 if(!/^\d+\.\d+\.\d+$/.test(marketingVersion))throw new Error('Invalid store marketing version: expected x.y.z');
 const rawBuild=String(platformBuild??env.IGR_STORE_BUILD??(major*10000+minor*100+patch)).trim();
 if(!/^[1-9]\d*$/.test(rawBuild))throw new Error('Invalid store build: expected a positive integer');
 const build=Number(rawBuild);
 if(!Number.isSafeInteger(build)||build>MAX_BUILD)throw new Error('Invalid store build: out of range');
 return Object.freeze({internalVersion:String(internal),marketingVersion,build});
}
