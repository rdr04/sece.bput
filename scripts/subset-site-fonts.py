"""Subset supplied font masters; retain Latin extensions, punctuation and site glyphs."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path('.perf-tools').resolve()))
from fontTools import subset
from fontTools.ttLib import TTFont
chars=set(range(0x20,0x250))|set(range(0x2000,0x2070))|set(range(0x20a0,0x20d0))
for root in ['src','public/runtime']:
 for p in Path(root).rglob('*'):
  if p.suffix in ['.ts','.tsx','.js','.json']:
   chars.update(map(ord,p.read_text(encoding='utf-8',errors='ignore')))
for p in Path('public/fonts/sece').glob('*.ttf'):
 font=TTFont(p);options=subset.Options();options.flavor='woff2';options.layout_features=['*']
 sub=subset.Subsetter(options=options);sub.populate(unicodes=chars);sub.subset(font)
 font.flavor='woff2';out=p.with_suffix('.woff2');font.save(out)
 print(p.name,p.stat().st_size,'->',out.stat().st_size)
