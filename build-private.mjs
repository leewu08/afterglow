// Optional personal build. Do not commit the supplied pack or generated private HTML.
import {readFileSync,writeFileSync} from 'node:fs';
import {build} from './build.mjs';
const [packPath,outPath]=process.argv.slice(2);
if(!packPath||!outPath||/(^|[\\/])index\.html$/i.test(outPath))throw Error('Usage: node build-private.mjs <pack.json> <personal.html> (not index.html)');
const p=JSON.parse(readFileSync(packPath,'utf8')),keys=['neutral','happy','surprised','thinking','content','recommend'];
if(p?.format!=='afterglow-bartender'||p.version!==1||!keys.every(k=>typeof p.frames?.[k]==='string'&&p.frames[k].length<=150000&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(p.frames[k])))throw Error('Invalid character pack');
const pack={format:p.format,version:1,frames:Object.fromEntries(keys.map(k=>[k,p.frames[k]]))};
const marker='const BARTENDER_DEFAULT_ART = null;';const html=build();
if(html.split(marker).length!==2)throw Error('Private build marker missing');
writeFileSync(outPath,html.replace(marker,'const BARTENDER_DEFAULT_ART = '+JSON.stringify(pack)+';'));
