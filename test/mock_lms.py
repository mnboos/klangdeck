import json, os, random, time, hashlib
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','Klangdeck','HTML','EN','plugins','Klangdeck')
random.seed(4)
def cover(seed): return f"/mock/cover/{seed}.svg"
ARTISTS=[("Nova Reyes",1),("The Lanterns",2),("Mila Sorrento",3),("Kofi Arden",4),("Glass Harbor",5),("Juno Vale",6),("Echo Park Choir",7),("Sable & Finch",8)]
WORDS="Midnight Velvet Golden Paper Electric Quiet River Neon Summer Static Ocean Wild Silver Hollow Fading Bright".split()
NOUNS="Hearts Lights Echoes Roads Skies Dreams Waves Signals Gardens Mirrors Cities Fires".split()
def name(r): return f"{r.choice(WORDS)} {r.choice(NOUNS)}"
def mk_track(i,r=None):
    r=r or random.Random(i); a=ARTISTS[i%len(ARTISTS)]; alb=100+i%12
    return {"type":"track","id":str(1000+i),"title":name(r),"artist":{"id":str(a[1]),"name":a[0]},"album":{"id":str(alb),"title":name(random.Random(alb))},"duration":150+r.randint(0,140),"cover":cover(f"a{alb}"),"explicit":1 if i%7==0 else 0}
def mk_album(i):
    r=random.Random(i); a=ARTISTS[i%len(ARTISTS)]
    return {"type":"album","id":str(100+i),"title":name(r),"artist":{"id":str(a[1]),"name":a[0]},"cover":cover(f"a{100+i}"),"year":str(2010+i%15),"date":f"{2010+i%15}-0{1+i%9}-12","nb_tracks":10,"record":"single" if i%4==0 else "album","duration":2600}
def mk_artist(i):
    a=ARTISTS[i%len(ARTISTS)]; return {"type":"artist","id":str(a[1]),"name":a[0],"cover":cover(f"r{a[1]}"),"fans":12345*(i+1),"albums":8}
def mk_pl(i): r=random.Random(500+i); return {"type":"playlist","id":str(500+i),"title":name(r),"cover":cover(f"p{i}"),"nb_tracks":40,"creator":"Deezer" if i%2 else "Martin","creatorId":"1"}
TR=[mk_track(i) for i in range(60)]
PODCASTS=[("Wissen kompakt","de","Jede Woche erklären wir, wie die Welt funktioniert und warum das für uns wichtig ist."),
          ("Deep Dive Daily","en","Every day we take a deep dive into the stories that shape the world and what they mean for you."),
          ("Café Culture","fr","Chaque semaine, nous parlons de la culture et des idées qui sont dans l'air du temps."),
          ("Geschichte erzählt","de","Wir erzählen die Geschichte von Menschen, die mit Mut und Ideen die Welt verändert haben."),
          ("Night Owls","en","Stories for the late hours, with guests who have something to say about life and work.")]
def mk_pod(i): t,l,d=PODCASTS[i]; return {"type":"podcast","id":str(700+i),"title":t,"description":d,"cover":cover(f"pod{i}"),"fans":1000*(i+1),"language":l,"explicit":0}
def mk_ep(i,p=None):
    p=p if p is not None else i%len(PODCASTS); t,l,d=PODCASTS[p]
    return {"type":"episode","id":str(9000+i),"title":f"Folge {i+1}: {name(random.Random(i))}","description":d,"duration":600+i*240,"date":f"2026-12-{1+i%12:02d}","cover":cover(f"pod{p}"),"podcast":{"id":str(700+p),"title":t},"uri":f"deezerpodcast://{9000+i}","language":l if i%3 else None}
STATE={"queue":[],"cur":0,"mode":"stop","time":0.0,"t0":time.time(),"vol":55,"shuffle":0,"repeat":0,"stamp":1.0,"live":0}
def setq(tracks,idx=0):
    STATE.update(queue=tracks,cur=idx,mode="play",time=0.0,t0=time.time(),stamp=time.time())
setq(TR[3:15],0)
# Flow/Radio: ein Warteschlangen-Eintrag mit Stream-URL, darin wechselnde Titel (wie im echten LMS)
def live_track():
    q=STATE["queue"]; return TR[(STATE["live"]*7+1)%len(TR)] if q and q[STATE["cur"]].get("url","").endswith((".flow",".dzr")) else None
def kd(cmd,p):
    if cmd=="playing":
        t=live_track() or (STATE["queue"][STATE["cur"]] if STATE["queue"] else None); return {"track":t} if t else {}
    if cmd=="status": return {"user":"Martin","format":"flc","userId":"1"}
    if cmd=="flows":
        moods=["motivation","party","chill","melancholy","you_and_me","focus"]; gen=["pop","rap","rock","alternative","jazz","classical","latin","soul","lofi","rnb"]
        nm={"you_and_me":"Du & ich","melancholy":"Melancholie","party":"Party","chill":"Chillen","focus":"Fokus","motivation":"Motivation"}
        return {"flow":{"id":"flow","title":"Flow","uri":"deezer://user.flow"},"moods":[{"id":m,"title":nm.get(m,m.title()),"image":f"/plugins/Deezer/html/{m}.png","uri":f"deezer://mood:{m}.flow"} for m in moods],"genres":[{"id":g,"title":g.title(),"uri":f"deezer://genre:{g}.flow"} for g in gen]}
    if cmd=="home":
        return {"sections":[{"title":"Für dich gemacht","items":[{"type":"mix","kind":"smart","id":f"s{i}","title":f"Daily Mix {i+1}","subtitle":", ".join(a[0] for a in ARTISTS[i:i+2]),"cover":cover(f"m{i}")} for i in range(6)]},
                            {"title":"Weiterhören","items":[mk_album(i) for i in range(3)]+[mk_pl(1)]+[mk_artist(2)]}]}
    if cmd=="chart": return {"tracks":TR[:40],"albums":[mk_album(i) for i in range(8)],"artists":[mk_artist(i) for i in range(8)],"playlists":[mk_pl(i) for i in range(6)]}
    if cmd=="releases": return [mk_album(i+20) for i in range(8)]
    if cmd=="radios": return [{"type":"radio","id":str(30+i),"title":t,"cover":cover(f"rad{i}"),"uri":f"deezer://radio/{30+i}/tracks.dzr"} for i,t in enumerate(["Pop","Indie","Jazz","Chill","Rock"])]
    if cmd=="search":
        t=p.get("type","all"); q=p.get("q","")
        if t=="podcast": return {"podcast":[mk_pod(i) for i in range(len(PODCASTS))]}
        if t=="episode": return {"episode":[mk_ep(i) for i in range(12)]}
        if t=="track": return {"track":TR[:25]}
        if t=="artist": return {"artist":[mk_artist(i) for i in range(6)]}
        if t=="album": return {"album":[mk_album(i) for i in range(12)]}
        if t=="playlist": return {"playlist":[mk_pl(i) for i in range(8)]}
        return {"track":TR[5:20],"album":[mk_album(i) for i in range(6)],"artist":[mk_artist(i) for i in range(5)],"playlist":[mk_pl(i) for i in range(5)],"podcast":[mk_pod(i) for i in range(len(PODCASTS))]}
    if cmd=="podcast":
        i=int(p["id"])-700; return {"podcast":mk_pod(i),"episodes":[mk_ep(k,i) for k in range(8)]}
    if cmd=="album":
        a=mk_album(int(p["id"])-100); ts=[dict(mk_track(i),album={"id":a["id"],"title":a["title"]},artist=a["artist"],cover=a["cover"]) for i in range(10)]
        return {"album":a,"tracks":ts}
    if cmd=="artist":
        i=int(p["id"])-1; return {"artist":mk_artist(i),"top":[dict(t,artist={"id":p["id"],"name":ARTISTS[i][0]}) for t in TR[:10]],"albums":[mk_album(i+k*8) for k in range(6)],"related":[mk_artist(k) for k in range(8) if k!=i]}
    if cmd=="playlist": return {"playlist":mk_pl(int(p["id"])-500),"tracks":TR[10:40]}
    if cmd=="mix": return {"tracks":TR[20:45]}
    if cmd=="favorites":
        t=p.get("type"); return {"tracks":TR[::3],"albums":[mk_album(i) for i in range(10)],"artists":[mk_artist(i) for i in range(8)],"playlists":[mk_pl(i) for i in range(7)]}[t]
    if cmd=="history": return TR[30:50]
    if cmd=="like": return {"ok":1}
    if cmd=="play":
        src=p.get("src"); idx=int(p.get("index",0))
        tracks = [next((t for t in TR if t["id"]==x), mk_track(0)) for x in p.get("ids","").split(",")] if src=="ids" else TR[10:30]
        mode=p.get("mode","play")
        if mode=="add": STATE["queue"]+=tracks; STATE["stamp"]=time.time()
        elif mode=="next": STATE["queue"][STATE["cur"]+1:STATE["cur"]+1]=tracks; STATE["stamp"]=time.time()
        else: setq(tracks,idx)
        return {"count":len(tracks)}
    return None
def lms_track(t): return {"title":t["title"],"artist":t["artist"]["name"],"album":t["album"]["title"],"duration":t["duration"],"artwork_url":t["cover"].lstrip("/"),"url":t.get("url") or f"deezer://{t['id']}.flc"}
def status(p0,p1):
    S=STATE; el=S["time"]+(time.time()-S["t0"] if S["mode"]=="play" else 0)
    q=S["queue"]; cur=S["cur"]; live=live_track()
    if live: q=[dict(live,url=q[cur]["url"])]
    r={"mode":S["mode"],"time":el,"mixer volume":S["vol"],"playlist shuffle":S["shuffle"],"playlist repeat":S["repeat"],"playlist_tracks":len(q),"playlist_cur_index":str(cur),"playlist_timestamp":S["stamp"],"player_name":"Wohnzimmer"}
    if q: r["duration"]=q[cur]["duration"]
    if p0=="-": r["playlist_loop"]=[dict(lms_track(q[cur]),**{"playlist index":cur})] if q else []
    else: r["playlist_loop"]=[dict(lms_track(t),**{"playlist index":i}) for i,t in enumerate(q)]
    return r
def handle(player,c):
    S=STATE
    if c[0]=="players": return {"players_loop":[{"playerid":"aa:bb","name":"Wohnzimmer","connected":1,"isplaying":1,"modelname":"SqueezeLite"},{"playerid":"cc:dd","name":"Küche","connected":1,"isplaying":0,"modelname":"SqueezeLite"},{"playerid":"ee:ff","name":"Werkstatt","connected":0,"isplaying":0,"modelname":"SqueezeLite"}]}
    if c[0]=="status": return status(c[1],c[2])
    if c[0]=="klangdeck":
        p=dict(x.split(":",1) for x in c[2:]); d=kd(c[1],p); return {"data":d} if d is not None else {"error":"bad"}
    if c[0]=="pause":
        if c[1]=="1": S["time"]+=time.time()-S["t0"]; S["mode"]="pause"
        else: S["t0"]=time.time(); S["mode"]="play"
    if c[0]=="mixer": S["vol"]=int(c[2])
    if c[0]=="time": S["time"]=float(c[1]); S["t0"]=time.time()
    if c[0]=="playlist":
        if c[1]=="index":
            v=c[2]; S["live"]+=1; S["cur"]= (S["cur"]+int(v)) if v[0] in "+-" else int(v); S["cur"]%=max(1,len(S["queue"])); S["time"]=0; S["t0"]=time.time(); S["mode"]="play"
        if c[1]=="shuffle": S["shuffle"]=int(c[2])
        if c[1]=="repeat": S["repeat"]=int(c[2])
        if c[1]=="clear": S["queue"]=[]; S["stamp"]=time.time()
        if c[1]=="delete": S["queue"].pop(int(c[2])); S["stamp"]=time.time()
        if c[1]=="move": i,j=int(c[2]),int(c[3]); t=S["queue"].pop(i); S["queue"].insert(j,t); S["stamp"]=time.time()
        if c[1] in ("play","add","insert"): 
            t={"type":"track","id":"0","title":c[3] if len(c)>3 and c[3] else c[2],"artist":{"name":"Deezer Flow"},"album":{"title":""},"duration":0,"cover":cover("flow"),"url":c[2]}
            if c[1]=="play": setq([t])
    return {}
PAL=["#ff7a59","#7b5cff","#2bb3ff","#ff4f8b","#1fbf8f","#ffb36b","#e8c547","#5b8def"]
def svg(seed):
    h=int(hashlib.md5(seed.encode()).hexdigest(),16); a=PAL[h%8]; b=PAL[(h>>4)%8]; s=(h>>8)%60+20
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><circle cx="{s}" cy="{100-s}" r="{s/2+10}" fill="#fff" opacity=".18"/><circle cx="{100-s/2}" cy="{s}" r="14" fill="#000" opacity=".15"/></svg>'
class H(BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def send(self,code,body,ct):
        b=body.encode() if isinstance(body,str) else body
        self.send_response(code); self.send_header("Content-Type",ct); self.send_header("Content-Length",str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        p=self.path.split("?")[0]
        if p in("/klangdeck","/klangdeck/"): return self.send(200,open(ROOT+"/index.html").read(),"text/html")
        if p.startswith("/plugins/Klangdeck/"):
            f=ROOT+"/"+p.split("/plugins/Klangdeck/")[1]
            if os.path.exists(f):
                ct={"js":"application/javascript","css":"text/css","svg":"image/svg+xml","json":"application/json","html":"text/html"}[f.rsplit(".",1)[1]]
                return self.send(200,open(f,"rb").read(),ct)
        if p.startswith("/mock/cover/"): return self.send(200,svg(p),"image/svg+xml")
        self.send(404,"nf","text/plain")
    def do_POST(self):
        body=json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        player,c=body["params"]; r=handle(player,[str(x) for x in c])
        self.send(200,json.dumps({"id":1,"result":r}),"application/json")
import sys
port=int(sys.argv[1]) if len(sys.argv)>1 else 9123
print(f"Mock-LMS: http://127.0.0.1:{port}/klangdeck")
ThreadingHTTPServer(("127.0.0.1",port),H).serve_forever()
