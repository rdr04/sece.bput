// One-time, syntax-aware migration of the retained DOM controllers.
import ts from 'typescript';
import { readFile, writeFile } from 'node:fs/promises';
const file='public/runtime/website.js';
const source=await readFile(file,'utf8');
if(source.includes('window.__seceMountWebsite'))throw Error('Already scoped');
await writeFile('artifacts/scroll-audit/baseline/website.js',source);
const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
const edits=[];
function visit(node){
 if(ts.isCallExpression(node)&&ts.isPropertyAccessExpression(node.expression)){
  const access=node.expression;
  if(access.name.text==='addEventListener'){
   edits.push([node.getStart(),node.arguments.pos,`listen(${access.expression.getText(ast)},`]);
  }
  if(access.name.text==='then'&&node.arguments.length){
   const arg=node.arguments[0];edits.push([arg.getStart(),arg.getStart(),'owned('],[arg.end,arg.end,')']);
  }
 }
 if(ts.isBinaryExpression(node)&&node.operatorToken.kind===ts.SyntaxKind.EqualsToken&&ts.isPropertyAccessExpression(node.left)&&node.left.name.text==='onclick'){
  edits.push([node.right.getStart(),node.right.getStart(),'owned('],[node.right.end,node.right.end,')']);
 }
 ts.forEachChild(node,visit);
}
visit(ast);
let body=source;
for(const [start,end,text] of edits.sort((a,b)=>b[0]-a[0]))body=body.slice(0,start)+text+body.slice(end);
const prefix=`/* Each landing-page mount owns its listeners, observers, clocks and GSAP context. */
window.__seceMountWebsite = function mountWebsite() {
  const cleanups = [], frames = new Set(), timers = new Set();
  let disposed = false;
  const scope = gsap.context(() => {});
  const owned = callback => scope.add(null, function(...args) {
    if (!disposed) return callback.apply(this, args);
  });
  function listen(target, type, callback, options) {
    if (!target) return;
    const handler = owned(callback);
    target.addEventListener(type, handler, options);
    cleanups.push(() => target.removeEventListener(type, handler, options));
  }
  function requestAnimationFrame(callback) {
    if (disposed) return 0;
    const id = window.requestAnimationFrame(owned(time => { frames.delete(id); callback(time); }));
    frames.add(id); return id;
  }
  function cancelAnimationFrame(id) { frames.delete(id); window.cancelAnimationFrame(id); }
  function setTimeout(callback, delay) {
    if (disposed) return 0;
    const id = window.setTimeout(owned(() => { timers.delete(id); callback(); }), delay);
    timers.add(id); return id;
  }
  function clearTimeout(id) { timers.delete(id); window.clearTimeout(id); }
  const IntersectionObserver = class extends window.IntersectionObserver {
    constructor(callback, options) { super(owned(callback), options); cleanups.push(() => this.disconnect()); }
  };
  const ResizeObserver = class extends window.ResizeObserver {
    constructor(callback, options) { super(owned(callback), options); cleanups.push(() => this.disconnect()); }
  };
  scope.add(() => {
`;
const suffix=`
  });
  return () => {
    disposed = true;
    cleanups.reverse().forEach(cleanup => cleanup());
    frames.forEach(id => window.cancelAnimationFrame(id));
    timers.forEach(id => window.clearTimeout(id));
    scope.revert();
    delete window.seceScrollEntry;
  };
};
`;
await writeFile(file,prefix+body+suffix);
