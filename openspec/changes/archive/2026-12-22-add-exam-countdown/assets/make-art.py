import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
fontp, outdir = sys.argv[1], sys.argv[2]
F = TTFont(fontp); GS = F.getGlyphSet(); CM = F.getBestCmap(); UPM = 1000
def text(s, x, base, size, fill, track=0):
    """outlined text; returns (svg, width)"""
    k = size/UPM; d=[]; cx = x
    for ch in s:
        g = CM[ord(ch)]; pen = SVGPathPen(GS, ntos=lambda v: f"{v:.1f}".rstrip('0').rstrip('.'))
        GS[g].draw(TransformPen(pen, (k,0,0,-k,cx,base))); d.append(pen.getCommands())
        cx += F['hmtx'][g][0]*k + track
    return f'<path fill="{fill}" d="{"".join(d)}"/>', cx-x-track
def width(s,size,track=0): return text(s,0,0,size,'#000',track)[1]
BG,INK,ACC='#000','#fff','#22d3ee'
def bar(x,y,w,h,stroke,fillfrac,cuts=(),halfth=None,r=None):
    r = r if r is not None else stroke*1.2; halfth = halfth or stroke*1.5; o=[]
    cid=f'c{int(x)}{int(y)}'
    o.append(f'<clipPath id="{cid}"><rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r+stroke/2:.1f}"/></clipPath><g clip-path="url(#{cid})">')
    fy = y+h*(1-fillfrac)
    o.append(f'<rect x="{x:.1f}" y="{fy:.1f}" width="{w:.1f}" height="{h*fillfrac:.1f}" fill="{INK}"/>')
    for c in cuts:
        cy=y+h*(1-c); o.append(f'<rect x="{x:.1f}" y="{cy-stroke*.45:.1f}" width="{w:.1f}" height="{stroke*.9:.1f}" fill="{BG}"/>')
    my=y+h/2
    o.append(f'<rect x="{x:.1f}" y="{my-halfth/2-stroke*.7:.1f}" width="{w:.1f}" height="{halfth+stroke*1.4:.1f}" fill="{BG}"/>')
    o.append(f'<rect x="{x:.1f}" y="{my-halfth/2:.1f}" width="{w:.1f}" height="{halfth:.1f}" fill="{ACC}"/>')
    o.append('</g>')
    o.append(f'<rect x="{x+stroke/2:.1f}" y="{y+stroke/2:.1f}" width="{w-stroke:.1f}" height="{h-stroke:.1f}" rx="{r:.1f}" fill="none" stroke="{INK}" stroke-width="{stroke:.1f}"/>')
    return ''.join(o)
def icon(scale, rx=0):
    H=180*scale; fs=H/.7; gap=22*scale; bw=52*scale
    # ink bounds of "90": trim side bearings (9: lsb 21, 0: rsb 38 of 1000)
    nw=width('90',fs); l=21*fs/UPM; rgt=38*fs/UPM; tot=nw-l-rgt+gap+bw
    x0=256-tot/2; y0=256-H/2
    t,_=text('90',x0-l,y0+H,fs,INK)
    b=bar(x0+nw-l-rgt+gap,y0,bw,H,11*scale,.72,cuts=(),halfth=15*scale)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="{rx}" fill="{BG}"/>{t}{b}</svg>\n'
open(outdir+'/icon.svg','w').write(icon(1.3))
open(outdir+'/icon-maskable.svg','w').write(icon(1.0))
open(outdir+'/favicon.svg','w').write(icon(1.3,rx=104))
# og image 1200x630
H=310; fs=H/.7; y0=(630-H)/2; x0=84
l=21*fs/UPM; rgt=38*fs/UPM; nw=width('90',fs)
t,_=text('90',x0-l,y0+H,fs,INK); bx=x0+nw-l-rgt+38
b=bar(bx,y0,84,H,13,36/90,cuts=(15/90,30/90),halfth=17)
# passed ticks as stubs
st=''.join(f'<rect x="{xx:.1f}" y="{y0+H*(1-c)-5.5:.1f}" width="20" height="11" fill="{INK}"/>' for c in (60/90,75/90) for xx in (bx+6,bx+84-26))
tx=bx+84+64
w1,_=text('Exam',tx,y0+73,104,INK); w2,ww=text('Countdown',tx,y0+73+106,104,INK)
sc=min(1,(1200-84-tx)/ww)
words=f'<g transform="translate({tx:.1f} {y0:.1f}) scale({sc:.4f}) translate({-tx:.1f} {-y0:.1f})">{w1}{w2}</g>'
tag1,_=text('Minutes left.',tx,y0+H-54,42,ACC); tag2,_=text('Readable from the back row.',tx,y0+H,42,INK)
tagw=width('Readable from the back row.',42); sc2=min(1,(1200-84-tx)/tagw)
tags=f'<g transform="translate({tx:.1f} {y0+H:.1f}) scale({sc2:.4f}) translate({-tx:.1f} {-(y0+H):.1f})">{tag1}{tag2}</g>'
t36,_=text('36',x0-l,y0+H,fs,INK)
open(outdir+'/og-image.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="{BG}"/>{t36}{b}{st}{words}{tags}</svg>\n')
print('tx',tx,'sc',sc,sc2)
