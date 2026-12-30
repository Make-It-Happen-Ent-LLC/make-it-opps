import json,re,os
root='/home/hatch/workspace/djys-json-render'; prev=root+'/preview'
inv=json.load(open(root+'/inventory.json'))
pub=[c for c in inv['components'] if c['scope']=='public']
def name(c):
    ex=[e['name'] for e in c['exports'] if e['name'][0].isupper()]
    base=os.path.basename(c['path']).replace('.tsx','')
    n=ex[0] if ex else base
    # disambiguate generic Page etc
    if n in ('Page','Home','Article','FieldNotes','MediaPage','PublicRoute','NotFound','ErrorPage','GlobalError','RootLayout','ThankYou','RoomsAssistPage','WeddingsPreview','CorporatePreview','LivePreview','MusicPreview','SportsPreview'):
        parts=c['path'].replace('app/','').replace('/page.tsx','').replace('.tsx','').split('/')
        n=''.join(p.strip('[]').replace('-',' ').title().replace(' ','') for p in parts if p not in ('components','destinations')) or n
        if c['path']=='app/page.tsx': n='HomePage'
        if c['path']=='app/layout.tsx': n='RootLayout'
    return n
entries=[]; seen={}
for c in pub:
    n=name(c)
    if n in seen: n=n+str(len(seen))
    seen[n]=c['path']
    heavy=any(k in c['interactivity'] for k in ['canvas/webgl']) or 'Shader' in n or 'Canvas' in n
    entries.append({"name":n,"sourcePath":c['path'],"type":c['type'],"rendering":c['rendering'],"propsSignature":c['propsSignature'],"interactivity":c['interactivity'],"island":"poster" if heavy else None})
print(len(entries),[e['name'] for e in entries])
json.dump(entries,open(prev+'/lib/catalog-entries.json','w'),indent=1)
media=[]
for m in inv['media']:
    media.append({"path":m['path'],"root":m['root'],"publicUrl":m.get('publicUrl'),"serveUrl":("/media-files/"+m['path'][len('public/'):]) if m['root']=='public' else None,"type":m['type'],"ext":m['ext'],"bytes":m['bytes'],"referenced":m['referenced']})
json.dump(media,open(prev+'/lib/media-registry.json','w'),indent=1)
print('media',len(media))
