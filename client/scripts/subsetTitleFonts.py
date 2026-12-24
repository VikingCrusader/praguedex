"""Build the two small web fonts behind the Simplified-Chinese Explore title.

  python client/scripts/subsetTitleFonts.py

- public/fonts/zhuque-title.woff2: 朱雀仿宋 (Zhuque Fangsong v0.212, OFL), cut
  down to the characters the Chinese titles (Explore, History) can show, in Simplified and in
  Traditional (converted with src/utils/zhTW, as the app does): the zh title
  strings in LanguageContext.jsx, "布拉格{n}区", and the zh quarter names in
  utils/pragueQuarters.js. Rerun after changing any of those.
- public/fonts/title-digits.woff2: just 0-9 from Manufacturing Consent (OFL),
  the navbar wordmark's blackletter, used for the district numbers.

- public/fonts/zhuque-history.woff2: the same 朱雀仿宋 cut down to every
  character in the History Timeline's Chinese text (server/src/data's
  seedHistoryEvents.js, historyOverviews.js, historyEras.js), Simplified and
  Traditional, for the event body text. Rerun after adding History content,
  or a new character falls back to Noto Serif.

- public/fonts/song/*.woff2 + src/styles/songFont.css: 霞鹜新致宋 (LXGW Neo
  ZhiSong v1.071, IPA Font License 1.0), the whole font cut into slices, each
  declared with its own unicode-range, so the browser downloads only the
  slices a page uses (how Google Fonts serves Chinese). Used as "Praguedex
  Song" for the zh History titles and body and the zh card and pack stories
  (2026-12-20, user's call). Nothing needs rebuilding when content changes:
  every character the font has is in some slice. Characters in the app's own
  content come first, most frequent first, so a page needs few slices.
  Under the IPA licence the slices are a Derived Program: they must not carry
  the original's name (the name table is rewritten to "Praguedex Song"),
  must ship under the same licence (IPA_Font_License_Agreement_v1.0.txt) and
  must say where the original is (README-song.txt), all in public/fonts/.

- public/fonts/hei/*.woff2 + src/styles/heiFont.css: 霞鹜新晰黑 屏幕阅读版 (LXGW
  Neo XiHei Screen, IPA Font License 1.0), sliced the same way as "Praguedex
  Hei", for the zh interface: navigation, buttons, filters, labels, forms
  (2026-12-23, user's call). README-hei.txt says where the original is.

To rebuild only some of them, name them: `subsetTitleFonts.py title hei`
(title, history, song, hei). Rebuilding song or hei reshuffles their slices,
so leave them alone unless the source font changes.

Zhuque and Manufacturing Consent are OFL; OFL.txt in public/fonts/ covers them.
Needs fontTools and brotli (pip install fonttools brotli) and node (for
opencc-js from client/node_modules). The source fonts are downloaded into a
temp folder on first run.
"""
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

from fontTools import subset

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'fonts')
SOURCES = {
    # Official release; earlier preview versions lack most Traditional forms.
    'zhuque.ttf': 'https://github.com/TrionesType/zhuque/releases/download/v0.212/ZhuqueFangsong-v0.212.zip',
    'mc.ttf': 'https://github.com/google/fonts/raw/main/ofl/manufacturingconsent/ManufacturingConsent-Regular.ttf',
    'neozhisong.ttf': 'https://github.com/lxgw/LxgwNeoZhiSong/releases/download/v1.071/LXGWNeoZhiSong.ttf',
    'neoxihei-screen.ttf': 'https://github.com/lxgw/LxgwNeoXiZhi-Screen/releases/download/26.11.11/LXGWNeoXiHeiScreen.ttf',
}

# The IPA licence bars the original's name on a derived font (see above).
SONG_NAME = 'Praguedex Song'
SONG_DIR = os.path.join(OUT, 'song')
SONG_CSS = os.path.join(ROOT, 'src', 'styles', 'songFont.css')
HEI_NAME = 'Praguedex Hei'
HEI_DIR = os.path.join(OUT, 'hei')
HEI_CSS = os.path.join(ROOT, 'src', 'styles', 'heiFont.css')
# Chinese punctuation below U+2E80 (dashes, curly quotes, ellipsis).
HEI_EXTRA = '\u2014\u2018\u2019\u201c\u201d\u2026'


def source(name):
    path = os.path.join(tempfile.gettempdir(), 'prague-stories-fonts', name)
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        print('downloading', name)
        data = urllib.request.urlopen(SOURCES[name]).read()
        if SOURCES[name].endswith('.zip'):
            z = zipfile.ZipFile(io.BytesIO(data))
            data = z.read(next(n for n in z.namelist() if n.endswith('.ttf')))
        with open(path, 'wb') as f:
            f.write(data)
    return path


def title_chars():
    lang = open(os.path.join(ROOT, 'src', 'context', 'LanguageContext.jsx'), encoding='utf-8').read()
    zh = lang[lang.index('  zh: {'):]
    zh = zh[:zh.index('\n  },')]
    text = ''
    # Every page title: all keys named *.title..., so a new one (the Packs view,
    # My Collections, the map) can't be forgotten, and the few named otherwise.
    keys = sorted(set(re.findall(r"'(\w+\.title\w*)': '", zh)))
    for key in keys + ['detail.district', 'history.heroTitle', 'explore.myCollection',
                       'nav.more', 'auth.login', 'auth.register', 'draw.modeHunt']:
        m = re.search(r"'%s': '([^']*)'" % re.escape(key), zh)
        if not m:
            sys.exit('missing zh string ' + key)
        text += m.group(1).replace('{n}', '')
    rarity = open(os.path.join(ROOT, 'src', 'utils', 'rarity.js'), encoding='utf-8').read()
    text += re.search(r"zh: \{[^}]*expedition: '([^']*)'", rarity).group(1)
    quarters = open(os.path.join(ROOT, 'src', 'utils', 'pragueQuarters.js'), encoding='utf-8').read()
    text += ''.join(re.findall(r"zh: '([^']*)'", quarters))
    guide = open(os.path.join(ROOT, 'src', 'utils', 'guideContent.js'), encoding='utf-8').read()
    text += re.search(r'title: "(探[^"]*)"', guide).group(1)
    # Traditional, with the app's own converter (one title a line).
    tw = to_traditional(text)
    return ''.join(sorted(set(text + tw) - set(' \n')))


def build_titles():
    """The title fonts, plus what keeps them right: the list of characters
    (src/__tests__/titleFont.test.js checks every title against it) and a
    version in the CSS address. Browsers keep /fonts/ files for a week, so
    without a new address a phone goes on using the old, smaller subset."""
    chars = title_chars()
    build(source('zhuque.ttf'), os.path.join(OUT, 'zhuque-title.woff2'), chars)
    build(source('mc.ttf'), os.path.join(OUT, 'title-digits.woff2'), '0123456789')
    with open(os.path.join(ROOT, 'scripts', 'zhuqueTitleChars.txt'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(chars + '\n')
    path = os.path.join(ROOT, 'src', 'styles', 'global.css')
    css = open(path, encoding='utf-8', newline='').read()
    for name in ('zhuque-title', 'title-digits'):
        data = open(os.path.join(OUT, name + '.woff2'), 'rb').read()
        css, n = re.subn(r'/fonts/%s\.woff2(\?v=\w+)?' % name,
                         '/fonts/%s.woff2?v=%s' % (name, hashlib.sha256(data).hexdigest()[:8]), css)
        if n != 1:
            sys.exit('expected one address of %s in global.css, found %d' % (name, n))
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(css)


def to_traditional(text):
    js = ("import { toTW } from './src/utils/zhTW/index.js';"
          "let s = ''; process.stdin.on('data', d => s += d);"
          "process.stdin.on('end', () => process.stdout.write(toTW(s)));")
    return subprocess.run(['node', '--no-warnings', '--input-type=module', '-e', js], input=text, cwd=ROOT, capture_output=True,
                          text=True, encoding='utf-8', check=True).stdout


def history_chars():
    """Every character the History Timeline's Chinese text can show, in
    Simplified and Traditional: the seed files hold all of it (the live DB
    is synced from them)."""
    data = os.path.join(ROOT, '..', 'server', 'src', 'data')
    text = ''
    for name in ('seedHistoryEvents.js', 'historyOverviews.js', 'historyEras.js'):
        text += open(os.path.join(data, name), encoding='utf-8').read()
    # Only CJK and full-width punctuation: Latin letters and digits fall back
    # to the next face in the stack, as in the rest of the zh body text.
    # Plus the era heads' chapter numbers (第十五章, utils/eraChapter.js).
    text += '第章一二三四五六七八九十'
    cjk = ''.join(sorted(set(c for c in text if ord(c) >= 0x2e80)))
    return ''.join(sorted(set(cjk + to_traditional(cjk)) - set(' \n')))


def build(src, out, text, rename=None, quiet=False):
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    font = subset.load_font(src, opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    if rename:
        name = font['name']
        for rec in list(name.names):
            if rec.nameID in (1, 3, 4, 6, 16, 17, 18, 21, 22):
                name.removeNames(nameID=rec.nameID)
        for nid, value in ((1, rename), (2, 'Regular'), (3, rename + ' subset'), (4, rename),
                           (6, rename.replace(' ', '') + '-Regular')):
            name.setName(value, nid, 3, 1, 0x409)
            name.setName(value, nid, 1, 0, 0)
    subset.save_font(font, out, opts)
    if not quiet:
        print(out, os.path.getsize(out), 'bytes,', len(text), 'chars')


def corpus_frequency():
    """Character counts over the app's own Chinese content: the server's data
    files and the client's source (UI strings, area guides). Only used to put
    common characters in the first slices; anything missing here still lands
    in a later slice."""
    counts = {}
    roots = [os.path.join(ROOT, '..', 'server', 'src', 'data'), os.path.join(ROOT, 'src')]
    for root in roots:
        for d, _, files in os.walk(root):
            for f in files:
                if f.endswith(('.js', '.jsx', '.json')):
                    for c in open(os.path.join(d, f), encoding='utf-8', errors='ignore').read():
                        if ord(c) >= 0x2e80:
                            counts[c] = counts.get(c, 0) + 1
    # The Traditional forms 繁體 readers see, right after their Simplified ones.
    simp = ''.join(counts)
    for c, t in zip(simp, to_traditional(simp)):
        if t != c and ord(t) >= 0x2e80:
            counts[t] = max(counts.get(t, 0), counts[c] - 0.5)
    return counts


def build_slices(src, family, original, folder, css, extra='', first=250, rest=500):
    """Slice the whole font: content characters by frequency in slices of
    `first`, then the rest of the font by code point in slices of `rest`."""
    from fontTools.ttLib import TTFont
    cmap = TTFont(src, lazy=True).getBestCmap()
    have = {cp for cp in cmap if cp >= 0x2e80 or chr(cp) in extra}
    counts = corpus_frequency()
    counts.update({c: 10 ** 9 for c in extra})
    used = sorted((ord(c) for c in counts if ord(c) in have), key=lambda cp: -counts[chr(cp)])
    other = sorted(have - set(used))
    groups = [used[i:i + first] for i in range(0, len(used), first)]
    groups += [other[i:i + rest] for i in range(0, len(other), rest)]
    os.makedirs(folder, exist_ok=True)
    for f in os.listdir(folder):
        os.remove(os.path.join(folder, f))
    rules = []
    for n, cps in enumerate(groups):
        name = '%03d.woff2' % n
        build(src, os.path.join(folder, name), ''.join(chr(cp) for cp in cps), rename=family, quiet=True)
        ranges = ','.join('U+%x' % cp for cp in sorted(cps))
        rules.append('@font-face{font-family:"%s";src:url("/fonts/%s/%s") format("woff2");'
                     'font-display:swap;unicode-range:%s}' % (family, os.path.basename(folder), name, ranges))
    with open(css, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* Generated by scripts/subsetTitleFonts.py: %s,\n'
                '   IPA Font License 1.0) renamed "%s", in %d unicode-range slices.\n'
                '   Licence and source: public/fonts/. Do not edit by hand. */\n' % (original, family, len(groups)))
        f.write('\n'.join(rules) + '\n')
    total = sum(os.path.getsize(os.path.join(folder, f)) for f in os.listdir(folder))
    print(len(groups), 'slices,', total, 'bytes in all,', len(used), 'content chars first')


PARTS = {
    'title': build_titles,
    'history': lambda: build(source('zhuque.ttf'), os.path.join(OUT, 'zhuque-history.woff2'), history_chars()),
    'song': lambda: build_slices(source('neozhisong.ttf'), SONG_NAME, '霞鹜新致宋 (LXGW Neo ZhiSong', SONG_DIR, SONG_CSS),
    'hei': lambda: build_slices(source('neoxihei-screen.ttf'), HEI_NAME, '霞鹜新晰黑 屏幕阅读版 (LXGW Neo XiHei Screen',
                                HEI_DIR, HEI_CSS, extra=HEI_EXTRA),
}


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for part in sys.argv[1:] or PARTS:
        PARTS[part]()
