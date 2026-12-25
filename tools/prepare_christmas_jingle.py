"""Render Jingle, Bells chorus from public domain score, Songs of Service 1918 #139.
Arr. Henry S. Sawyer, published arrangements copyright 1911 The Cable Co.;
Hymnary identifies it Public Domain. The scans actually read are:
https://hymnary.org/page/fetch/SoS1918/227/high
https://hymnary.org/page/fetch/SoS1918/228/high
No modern score, arrangement, recording or samples are used.
Transcription of four printed parts from p. 226 (scan 228), repeat endings.
"""
from pathlib import Path
import numpy as np
import math, io, wave, json, re, subprocess, hashlib, sys, shutil, os
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'build/demo-tools'))
import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
# MIDI pitches [soprano, alto, tenor, bass], followed by quarter-note units.
# G-major key (F#), with F-natural/E-flat and C# accidentals as printed.
# 0 indicates a rest in the printed part. Two eighths and dotted rhythmic values
# are retained exactly; original chorus marked "Accompanied by jingling glasses".
FIRST=[
(71,67,62,55,.5),(71,67,62,55,.5),(71,67,62,55,1),
(71,67,62,55,.5),(71,67,62,55,.5),(71,67,62,55,1)]
SECOND=[(71,67,62,55,.5),(74,65,59,55,.5),(67,64,60,55,.75),
(69,63,60,55,.25),(71,62,59,55,2)]
THIRD=[(72,64,55,48,.5),(72,64,55,48,.5),(72,64,55,48,.75),
(72,64,55,48,.25),(72,64,55,43,.5),(71,62,55,43,.5),(71,62,55,43,.5)]
ENDING1A=[(71,62,55,0,.25),(71,62,55,0,.25)]
ENDING1B=[(71,61,55,52,.5),(69,61,55,52,.5),(69,61,52,45,.5),
(67,61,57,45,.5),(69,62,54,50,.5),(74,66,57,0,1.5)]
ENDING2A=[(71,67,62,55,.25),(71,67,62,55,.25)]
ENDING2B=[(74,66,62,50,.5),(74,66,62,50,.5),(72,66,57,50,.5),
(69,66,60,50,.5),(67,62,59,43,1.5)]
PERFORM=[FIRST+SECOND+THIRD+ENDING1A+ENDING1B,FIRST+SECOND+THIRD+ENDING2A+ENDING2B]
assert [sum(row[4] for row in sec) for sec in PERFORM]==[16.0,15.5]
SR=44100; BPM=112; BEAT=60/BPM
NREP=3; DURATION=NREP*31.5*BEAT+2.5
OUT=np.zeros((int(DURATION*SR),2),dtype=np.float32)
RNG=np.random.default_rng(1918)
def struck(start,pitch,d,vol,pan,kind,hold=None):
    if not pitch:return
    f=440*2**((pitch-69)/12)
    dur=d*BEAT if hold is None else hold
    length=min(dur+1.45,DURATION-start)
    if length<=0:return
    t=np.arange(int(SR*length),dtype=np.float64)/SR
    y=np.zeros_like(t)
    # Damped modal bells plus soft-string piano simulation, all generated, zero samples.
    if kind=='celesta':
        partials=[(1,.78,1.6),(2,.17,.51),(3.01,.085,.30),(4.14,.046,.16),(5.43,.031,.13),(6.72,.018,.095)]
        att=.0038; release=.30
    else:
        partials=[(1,.78,2.0),(2.002,.24,.90),(3.012,.12,.53),(4.026,.063,.29),(5.052,.029,.20),(6.091,.012,.10)]
        att=.008; release=.42
    for ratio,weight,decay in partials:
        phase=RNG.uniform(-.13,.13)
        y+=weight*np.exp(-t/decay)*np.sin(2*np.pi*f*ratio*t+phase)
        if kind=='piano' and ratio<=3.012:
            y+=.072*weight*np.exp(-t/(decay*.68))*np.sin(2*np.pi*f*ratio*1.0014*t+phase)
    env=(1-np.exp(-t/att))*np.exp(-np.maximum(0,t-dur*.88)/release)
    y*=env*vol
    i=round(start*SR);j=min(i+len(y),len(OUT));y=y[:j-i]
    OUT[i:j,0]+=y*math.sqrt(1-pan);OUT[i:j,1]+=y*math.sqrt(pan)
def sleigh(start,amp,pan):
    t=np.arange(int(.20*SR))/SR
    z=np.zeros_like(t)
    # Tiny struck jingles, inharmonic and unpitched relative to melody.
    for f,w,d in [(2387,.27,.056),(3194,.19,.042),(4029,.15,.035),(4870,.13,.025),(5723,.09,.018)]:
        z+=np.sin(2*np.pi*f*t+RNG.uniform(0,2*np.pi))*w*np.exp(-t/d)
    z+=RNG.normal(0,.045,t.shape)*np.exp(-t/.016)
    z*=amp*np.minimum(1,t/.0015)
    i=round(start*SR); j=min(len(OUT),i+len(z)); z=z[:j-i]
    OUT[i:j,0]+=z*math.sqrt(1-pan);OUT[i:j,1]+=z*math.sqrt(pan)
clock=.015
for repeat in range(NREP):
    for ending,events in enumerate(PERFORM):
        for index,(s,a,ten,b,d) in enumerate(events):
            accent=1.04 if index%4==0 else 1
            # Three subtly varying calm festive passes; no added pitches.
            struck(clock,s,d,.24*accent*(1 if repeat!=1 else .84),.45,'celesta')
            struck(clock+.006,s,d,.056 if repeat!=1 else .123,.55,'piano')
            struck(clock+.010,a,d,.091*accent,.60,'piano')
            struck(clock+.014,ten,d,.055*accent,.55,'piano')
            hold=2*BEAT if ending==0 and index==len(events)-2 else None
            struck(clock+.010,b,d,.082*accent,.35,'piano',hold)
            if index%2==0:
                sleigh(clock+.023,.016 if repeat==0 else .020,.70)
            clock+=d*BEAT
# Small deterministic stereo room reflections; not a sample-based reverberation.
dry=OUT.copy()
for seconds,amount in [(.047,.125),(.082,.071),(.137,.047),(.215,.025)]:
    offset=round(seconds*SR)
    OUT[offset:,0]+=dry[:-offset,1]*amount
    OUT[offset:,1]+=dry[:-offset,0]*amount
envelope=np.minimum(1,np.arange(len(OUT))/(SR*.065));envelope*=np.clip((len(OUT)-1-np.arange(len(OUT)))/(SR*1.35),0,1)
OUT*=envelope[:,None]
OUT*=min(1,.79/max(1e-8,float(np.max(np.abs(OUT)))))
buf=io.BytesIO()
with wave.open(buf,'wb') as wav:
    wav.setnchannels(2);wav.setsampwidth(2);wav.setframerate(SR)
    wav.writeframes(np.asarray(OUT*32767,dtype='<i2').tobytes())
raw=buf.getvalue()
result=subprocess.run([FF,'-hide_banner','-loglevel','error','-i','pipe:0','-map_metadata','-1','-c:a','libvorbis','-q:a','4','-f','ogg','pipe:1'],input=raw,capture_output=True,check=True)
ogg=result.stdout
assert ogg.startswith(b'OggS') and len(ogg)>100000
stats=subprocess.run([FF,'-hide_banner','-i','pipe:0','-af','loudnorm=I=-23:TP=-2:LRA=11:print_format=json','-f','null','-'],input=ogg,capture_output=True,check=True)
loud=json.loads(re.search(r'\{\s*"input_i"[^}]+\}',stats.stderr.decode('utf8','replace')).group())
assert float(loud['input_i']) > -40 and float(loud['input_tp']) < -1
dst=ROOT/'music/christmas-jingle-bells.ogg'
meta=ROOT/'build/christmas-sources.json'
rows=json.loads(meta.read_text(encoding='utf8'))
assert any(row['file']=='christmas-silent-night.ogg' for row in rows)
old_sha=hashlib.sha256(dst.read_bytes()).hexdigest()
if old_sha=='d30017e81cd52581e587bf73d48b8625fa2d9376bd1d64b39b2338480946b144':
    back=ROOT/'build/music-source/christmas-jingle-bells-1857.ogg'
    back.parent.mkdir(parents=True,exist_ok=True)
    if not back.exists():shutil.copy2(dst,back)
    assert hashlib.sha256(back.read_bytes()).hexdigest()==old_sha
src={'title':'Jingle Bells (Songs of Service 1918, No. 139)',
     'displayTitle':'Jingle Bells · 节庆钟琴',
     'artist':'Pixel Weather (new celesta, soft piano and light sleigh-bell rendering)',
     'composer':'James Pierpont (1857); Henry S. Sawyer arrangement (1911, printed 1918)',
     'license':'Public domain 1911 arrangement, 1918 published edition (Hymnary PD); new rendering dedicated CC0 1.0 Universal',
     'source':'https://hymnary.org/hymn/SoS1918/139',
     'attachment':'https://hymnary.org/page/fetch/SoS1918/228/high',
     'scorePages':[
       {'url':'https://hymnary.org/page/fetch/SoS1918/227/high','sha256':'3909b1eb24dfd57a55e2cbc10a6a27f54f288f8e57c851d9b306198285fe300c'},
       {'url':'https://hymnary.org/page/fetch/SoS1918/228/high','sha256':'9495d1a50b4403de43c77a5b7a7e148594e175a77f34adba1a66edf375fe40dd'}],
     'originalSHA256':hashlib.sha256(raw).hexdigest(),
     'originalHashNote':'uncompressed newly rendered WAV bytes (not downloaded audio)',
     'packagedSHA256':hashlib.sha256(ogg).hexdigest(),
     'file':dst.name,'measuredLUFS':float(loud['input_i']),
     'measuredTruePeakDB':float(loud['input_tp']),
     'playbackGain':round(min(1,10**((-23-float(loud['input_i']))/20)),4),
     'duration':round(DURATION,2),
     'note':'Complete printed chorus with both repeat endings, four transcribed score voices, G major, Allegretto 112 BPM, three repetitions. Original score asks for jingling glass accompaniment; light additive sleigh-jingle effects are newly generated. No external recording, copyrighted modern arrangement, vocal or sample. Score actually read and archived by hash.'}
rows=[row for row in rows if row['file']!=dst.name]+[src]
pending=dst.with_suffix('.ogg.pending');pending.write_bytes(ogg)
assert hashlib.sha256(pending.read_bytes()).hexdigest()==src['packagedSHA256']
metapending=meta.with_suffix('.json.pending');metapending.write_text(json.dumps(rows,indent=2,ensure_ascii=False),encoding='utf8')
os.replace(pending,dst);os.replace(metapending,meta)
print(json.dumps(src,indent=2,ensure_ascii=False))
print('decoded bytes:',len(ogg),'legacy backup:',(ROOT/'build/music-source/christmas-jingle-bells-1857.ogg').exists())
