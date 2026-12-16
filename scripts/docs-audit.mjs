/** Dependency-free documentation inventory and current-entry-point link audit.
 * This is a heuristic source scan, not a parser or proof of comment quality.
 */
import {readdirSync,readFileSync,existsSync} from "node:fs";
import {resolve,relative,dirname,sep} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";

export const repositoryRoot=resolve(dirname(fileURLToPath(import.meta.url)),"..");

/** Enumerate regular files recursively; never traverse symlinks or generated output. */
export function listFiles(root,folder){
 const absolute=resolve(root,folder);
 if(!existsSync(absolute))return [];
 return readdirSync(absolute,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(entry=>{
  const path=relative(root,resolve(absolute,entry.name)).split(sep).join("/");
  return entry.isDirectory()?listFiles(root,path):entry.isFile()?[path]:[];
 });
}

/** Return simple Markdown inline link targets; ignore web URLs and same-page anchors. */
export function localLinks(markdown){
 return [...markdown.matchAll(/\]\(([^)\s]+)\)/g)].map(m=>m[1]).filter(s=>!s.startsWith("#")&&!/^[a-z][a-z0-9+.-]*:/i.test(s)).map(s=>s.split("#")[0]);
}

/** Discover named top-level exports and imports without executing application code. */
export function describeSource(source){
 const exports=[...source.matchAll(/^\s*export\s+(?:default\s+)?(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/gm)].map(m=>m[1]);
 const imports=[...source.matchAll(/(?:\bfrom\s+|^\s*import\s*)["'](\.[^"']+)["']/gm)].map(m=>m[1]);
 const first=source.trimStart();
 const header=first.startsWith("/**")||first.startsWith("/*")||first.startsWith("//");
 const generic=/Source file for AccessFlow\. Provides part of the app|Comment added in v15/.test(source.slice(0,500));
 return {exports:[...new Set(exports)],imports:[...new Set(imports)],header,generic};
}

/** Compare the committed inventory with source and support paths in a clean checkout. */
export function repositoryInventoryStatus(root=repositoryRoot){
 const folders=["src","test","tests","scripts","database","public",".github"];
 const expected=new Set(folders.flatMap(folder=>listFiles(root,folder)));
 const path="docs/development/REPOSITORY_INVENTORY.md";
 const actual=new Set(localLinks(readFileSync(resolve(root,path),"utf8")).map(target=>relative(root,resolve(root,dirname(path),target)).split(sep).join("/")).filter(p=>folders.some(folder=>p.startsWith(folder+"/"))));
 return {expected:expected.size,indexed:actual.size,missing:[...expected].filter(p=>!actual.has(p)).sort(),stale:[...actual].filter(p=>!expected.has(p)).sort()};
}

/** Verify the documentation directory is indexed; current guides have valid local targets. */
export function audit(root=repositoryRoot){
 const docs=listFiles(root,"docs").filter(p=>/\.(md|json)$/.test(p)&&p!=="docs/README.md");
 const index=readFileSync(resolve(root,"docs/README.md"),"utf8");
 const indexed=new Set(localLinks(index).map(p=>relative(root,resolve(root,"docs",p)).split(sep).join("/")));
 const unindexed=docs.filter(p=>!indexed.has(p));
 const current=["README.md","docs/README.md","docs/development/CURRENT_SYSTEM.md","docs/development/PLAY_WORLDS.md","docs/development/MAINTENANCE_GUIDE.md","docs/project/DEVELOPMENT_CHECKPOINT.md"];
 const broken=[];
 for(const path of current){
  for(const target of localLinks(readFileSync(resolve(root,path),"utf8"))){
   const absolute=resolve(root,dirname(path),target);
   if(!existsSync(absolute))broken.push({path,target});
  }
 }
 const source=listFiles(root,"src").filter(p=>/\.(js|jsx|css)$/.test(p));
 const modules=source.map(path=>({path,...describeSource(readFileSync(resolve(root,path),"utf8"))}));
 return {docs:docs.length,indexed:docs.length-unindexed.length,unindexed,broken,repositoryInventory:repositoryInventoryStatus(root),modules:modules.length,withoutHeader:modules.filter(m=>!m.header).map(m=>m.path),genericHeaders:modules.filter(m=>m.generic).map(m=>m.path)};
}

/** Generate a fresh per-module reference on demand; no stale generated symbols are committed. */
export function inventory(root=repositoryRoot){
 const files=listFiles(root,"src").filter(p=>/\.(js|jsx|css)$/.test(p));
 return ["# Source module inventory","", "Detected declarations and relative imports (heuristic; see actual source for full contracts).","",...files.flatMap(path=>{
  const m=describeSource(readFileSync(resolve(root,path),"utf8"));
  return ["## "+path,"","- Header: "+(m.generic?"legacy generic":m.header?"present":"not detected"),"- Named exports: "+(m.exports.join(", ")||"none detected"),"- Relative imports: "+(m.imports.join(", ")||"none detected"),""];
 })].join("\n");
}

/** Rank readability hotspots across code, tests, scripts and current documentation.
 * Long lines and file size are review signals, not defects or coverage metrics.
 */
export function maintainabilityReport(root = repositoryRoot) {
  const groups = [
    ["source", ["src"], /\.(js|jsx|css)$/],
    ["tests", ["test", "tests"], /\.(js|mjs|jsx)$/],
    ["scripts", ["scripts"], /\.(js|mjs)$/],
    ["documentation", ["docs"], /\.md$/],
  ];
  return Object.fromEntries(groups.map(([name, folders, pattern]) => {
    const files = folders.flatMap(folder => listFiles(root, folder))
      .filter(path => pattern.test(path))
      .map(path => {
        const lines = readFileSync(resolve(root, path), "utf8").split(/\r?\n/);
        return {
          path,
          lines: lines.length,
          longLines: lines.filter(line => line.length > 160).length,
          veryLongLines: lines.filter(line => line.length > 300).length,
        };
      });
    const bySize = [...files].sort((a, b) => b.lines - a.lines || a.path.localeCompare(b.path));
    const byDensity = [...files].sort((a, b) => b.veryLongLines - a.veryLongLines || a.path.localeCompare(b.path));
    return [name, {
      files: files.length,
      lines: files.reduce((total, file) => total + file.lines, 0),
      longLines: files.reduce((total, file) => total + file.longLines, 0),
      veryLongLines: files.reduce((total, file) => total + file.veryLongLines, 0),
      largest: bySize.slice(0, 5),
      densest: byDensity.slice(0, 5),
    }];
  }));
}

// Keep the module importable by Node tests without running the CLI.
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.argv.includes("--inventory"))console.log(inventory());
 else{
  const result=audit();
  console.log(JSON.stringify(result,null,2));
  console.log("MAINTAINABILITY", JSON.stringify(maintainabilityReport()));
  if(result.unindexed.length||result.broken.length||result.repositoryInventory.missing.length||result.repositoryInventory.stale.length||result.withoutHeader.length||result.genericHeaders.length)process.exitCode=1;
 }
}
