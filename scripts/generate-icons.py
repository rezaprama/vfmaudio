import io
import pathlib

from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from PIL import Image, ImageDraw, ImageFont

output = pathlib.Path('public/icons')
output.mkdir(exist_ok=True)
font_file = pathlib.Path('node_modules/@fontsource/dm-sans/files/dm-sans-latin-700-normal.woff')
font = TTFont(font_file)
font.flavor = None
ttf = io.BytesIO()
font.save(ttf)
ttf.seek(0)
canvas_size = 2048
image_font = ImageFont.truetype(ttf, 560)

for filename, size, scale in [('icon-192.png', 192, 1), ('icon-512.png', 512, 1), ('icon-maskable-512.png', 512, .86), ('apple-touch-icon.png', 180, 1)]:
    image = Image.new('RGB', (canvas_size, canvas_size), '#f4f1e9')
    draw = ImageDraw.Draw(image)
    label = 'vfm.'
    font_size = round(560 * scale)
    ttf.seek(0)
    active_font = ImageFont.truetype(ttf, font_size)
    left, top, right, bottom = draw.textbbox((0, 0), label, font=active_font)
    x = (canvas_size - (right - left)) / 2 - left
    y = (canvas_size - (bottom - top)) / 2 - top
    draw.text((x, y), 'vfm', font=active_font, fill='#242720')
    offset = draw.textlength('vfm', font=active_font)
    draw.text((x + offset, y), '.', font=active_font, fill='#a43d18')
    image.resize((size, size), Image.Resampling.LANCZOS).save(output / filename)

glyphs = font.getGlyphSet()
cmap = font.getBestCmap()
positions = []
advance = 0
for character in 'vfm.':
    name = cmap[ord(character)]
    pen = SVGPathPen(glyphs)
    glyphs[name].draw(pen)
    positions.append((advance, pen.getCommands(), '#a43d18' if character == '.' else '#242720'))
    advance += font['hmtx'].metrics[name][0]
scale = 336 / advance
paths = ''.join(f'<path fill="{color}" transform="translate({88 + x * scale:.3f} 326) scale({scale:.5f} {-scale:.5f})" d="{path}"/>' for x, path, color in positions)
(output / 'wordmark.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#f4f1e9"/>{paths}</svg>', encoding='utf-8')
print('Generated wordmark-derived PNG icons and SVG favicon.')
