"""Builds a font module for the customer PDFs.

jsPDF embeds TrueType outlines only and the brand fonts are OpenType/CFF, so
this converts one OTF into a Latin-subset TTF and writes it as a base64 module.
Needs fontTools (the Python that ships `ttx`).

  python scripts/build-pdf-font.py public/fonts/sohne/Sohne-Buch.otf \
    /tmp/Sohne-Buch.ttf src/assets/fonts/sohneBuch.ts sohneBuch
"""
import sys, base64, pathlib
from fontTools.ttLib import TTFont, newTable
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools import subset

src, out_ttf, out_ts, export = sys.argv[1:5]
# Latin only: Basic Latin, Latin-1, Latin Extended-A, general punctuation, currency.
unicodes = list(range(0x20,0x7F))+list(range(0xA0,0x180))+list(range(0x2010,0x2040))+[0x20AC,0x2122,0x2212]
opts = subset.Options(); opts.layout_features=[]; opts.name_IDs=['*']; opts.notdef_outline=True; opts.glyph_names=False; opts.drop_tables+=['DSIG','GPOS','GSUB','BASE','kern']
font = TTFont(src)
s = subset.Subsetter(opts); s.populate(unicodes=unicodes); s.subset(font)
order = font.getGlyphOrder(); gs = font.getGlyphSet()
glyf = newTable('glyf'); glyf.glyphOrder = order; glyf.glyphs = {}
for name in order:
    pen = TTGlyphPen(gs)
    gs[name].draw(Cu2QuPen(pen, max_err=1.0, reverse_direction=True))
    glyf.glyphs[name] = pen.glyph()
font['loca'] = newTable('loca'); font['glyf'] = glyf
del font['CFF ']
if 'VORG' in font: del font['VORG']
maxp = font['maxp']; maxp.tableVersion = 0x00010000
for k in ('maxZones','maxTwilightPoints','maxStorage','maxFunctionDefs','maxInstructionDefs','maxStackElements','maxSizeOfInstructions','maxComponentElements','maxComponentDepth'):
    setattr(maxp, k, 1 if k=='maxZones' else 0)
maxp.maxPoints=maxp.maxContours=maxp.maxCompositePoints=maxp.maxCompositeContours=0
post = font['post']; post.formatType = 3.0; post.extraNames=[]; post.mapping={}; post.glyphOrder=None
font.sfntVersion = '\x00\x01\x00\x00'
font['head'].glyphDataFormat = 0
font.save(out_ttf)
b = base64.b64encode(open(out_ttf,'rb').read()).decode()
pathlib.Path(out_ts).write_text(f"// Generated from {pathlib.Path(src).name} (Latin subset, TrueType outlines) for jsPDF.\nexport const {export} =\n  '{b}';\n")
print(pathlib.Path(out_ttf).name, len(order), 'glyphs', pathlib.Path(out_ttf).stat().st_size, 'bytes')
