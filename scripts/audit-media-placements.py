"""Audit rendered logical placements, grouping responsive/video and known source aliases."""
from html.parser import HTMLParser
from pathlib import Path
from collections import defaultdict
import json,re
root=Path(__file__).resolve().parents[1]
identities=re.compile(r'/(?:ys-monogram[^/]*|mih-demo-logo|make-it-happen-(?:gold|chrome))\.')
def family(src):
 name=src.rsplit('/',1)[-1]
 if any(t in name for t in ['arena-hero-','dj-ys-arena-']) or name in ['dj-ys-event-01.jpg','make-it-happen-hero.jpg']:return 'arena-hero'
 if 'illustrative-wedding-couple-portrait' in name:return 'wedding-hero'
 if name in ['redbull-vehicle-original.jpeg']:return 'corporate-hero'
 if name in ['packed-club.webp','ys-packed-room.webp']:return 'nightlife-hero'
 if name in ['soundset-stage.webp','ys-live-stage.webp']:return 'festival-wide'
 if 'first-avenue' in name:return 'first-avenue'
 if re.search(r'(poster|reel)-(\d+)',name):return 'performance-film-'+re.search(r'(poster|reel)-(\d+)',name).group(2)
 for key in ['wedding-ceremony','outdoor-dance-floor','ces-audiocu','website-select-first-dance','website-select-couple-moment']:
  if key in name:return key
 if 'djys-monogram' in name:return 'original-logo'
 if 'djys-flx10' in name:return 'controller'
 return re.sub(r'-(640|1280|1536)(?=\.)','',src)
class Page(HTMLParser):
 def __init__(self,route):super().__init__();self.route=route;self.stack=[];self.assets=[];self.texts=[];self.para=None
 def handle_starttag(self,tag,attrs):
  a=dict(attrs);classes=a.get('class','');slot=a.get('data-media-slot') or next((v[1].get('data-media-slot') for v in reversed(self.stack) if v[1].get('data-media-slot')),None)
  if tag in ['img','video','source']:
   for attr in ['src','poster','srcset']:
    for src in re.findall(r'/media/[^\s,]+',a.get(attr,'')):
     if identities.search(src):continue
     if family(src)=='original-logo' and any('demo-entrance' in at.get('class','') for _,at in self.stack):continue
     if not (root/'public'/src.lstrip('/')).exists():raise RuntimeError('Missing media '+src)
     self.assets.append((family(src),slot or 'unassigned',src))
  if tag=='p':
   skip=any(t in ['footer','nav'] or (t=='header' and not any(st[0]=='main' for st in self.stack)) or 'availability-v2' in at.get('class','') for t,at in self.stack)
   self.para=None if skip else []
  if tag not in ['img','source','meta','link','input','br','hr','area','base','embed','param','track','wbr']:self.stack.append((tag,a))
 def handle_endtag(self,tag):
  if tag=='p' and self.para is not None:
   text=' '.join(''.join(self.para).split());self.para=None
   if len(text)>90:self.texts.append(text)
  for i in range(len(self.stack)-1,-1,-1):
   if self.stack[i][0]==tag:self.stack=self.stack[:i];break
 def handle_data(self,data):
  if self.para is not None:self.para.append(data)
placements=defaultdict(set);sources=defaultdict(set);texts=defaultdict(set);pages=[]
for path in sorted((root/'.audit/public-routes').glob('*.html')):
 route='/' if path.stem=='home' else '/'+path.stem.replace('__','/');page=Page(route);page.feed(path.read_text());pages.append(route)
 for fam,slot,src in page.assets:placements[fam].add((route,slot));sources[fam].add(src)
 for t in page.texts:texts[t].add(route)
allowed={'arena-hero':{('/','home-hero'),('/sports','sports-hero')},'wedding-hero':{('/','home-hero'),('/weddings','wedding-hero')},'corporate-hero':{('/','home-hero'),('/corporate-events','corporate-events-hero')},'nightlife-hero':{('/','home-hero'),('/live','live-hero')}}
violations=[]
for fam,slots in placements.items():
 if len(slots)>1 and slots!=allowed.get(fam,set()):violations.append({'family':fam,'placements':sorted(slots)})
 if any(slot=='unassigned' for _,slot in slots):violations.append({'family':fam,'unassigned':sorted(slots)})
report={'routes':pages,'families':{f:{'placements':sorted(v),'source_aliases':sorted(sources[f])} for f,v in placements.items()},'violations':violations,'duplicate_long_copy':[{ 'text':t,'routes':sorted(rs)} for t,rs in texts.items() if len(rs)>1]}
(root/'.audit/media-placement-report.json').write_text(json.dumps(report,indent=2));print(json.dumps({'routes':len(pages),'families':len(placements),'violations':violations,'duplicate_long_copy':report['duplicate_long_copy']},indent=2))
if violations or report['duplicate_long_copy']:raise SystemExit(1)
