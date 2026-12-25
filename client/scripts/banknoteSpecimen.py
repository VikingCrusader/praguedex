"""Make a scan of a valid Czech banknote fit for the web, as decree 274/2011,
section 13(4) asks: at most 72 dpi at the note's real size, and an opaque
diagonal SPECIMEN at least 75% of its length and 15% of its height. The word
runs down the left side, away from the portrait. Then frame the result with
showcaseFrame.py.
Usage: python client/scripts/banknoteSpecimen.py <in> <out.png> <length in mm>"""
import sys
from PIL import Image, ImageDraw, ImageFont

LENGTH, HEIGHT, ANGLE, COLOUR = 0.755, 0.155, 28, (122, 24, 38, 255)

a = Image.open(sys.argv[1]).convert('RGB')
W = 886
H = round(a.height * W / a.width)
w = int(float(sys.argv[3]) / 25.4 * 72)
a = a.resize((w, round(H * w / W)), Image.LANCZOS).resize((W, H), Image.BICUBIC)

# capitals of exactly the asked height, spread out to the asked length
size = 40
while True:
    font = ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf', size)
    boxes = [font.getbbox(c) for c in 'SPECIMEN']
    if font.getbbox('E')[3] - font.getbbox('E')[1] >= HEIGHT * H:
        break
    size += 1
widths = [b[2] - b[0] for b in boxes]
gap = (LENGTH * W - sum(widths)) / 7
top = min(b[1] for b in boxes)
word = Image.new('RGBA', (round(LENGTH * W) + 2, max(b[3] for b in boxes) - top + 2), (0, 0, 0, 0))
d = ImageDraw.Draw(word)
x = 0
for c, b, cw in zip('SPECIMEN', boxes, widths):
    d.text((round(x) - b[0], 1 - top), c, font=font, fill=COLOUR)
    x += cw + gap
r = word.rotate(-ANGLE, expand=True, resample=Image.BICUBIC)
assert r.height <= H, 'too steep: the word would be cut off'
a.paste(r, (4, (H - r.height) // 2), r)
a.save(sys.argv[2])
print(sys.argv[2], 'gap', round(gap), 'word', r.size, 'note', a.size)
