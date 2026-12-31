#!/usr/bin/env python3
"""كل مصر — social cards, infographics and og images.

Usage:
  python3 desk/social.py daily  <site-dir> <spec.json>        # 01-<slug>.jpg … NN-summary.jpg
                                                              # KM_STORIES=1 also writes 9:16 versions
  python3 desk/social.py site   <site-dir> <spec.json>        # 1200x900 4:3 story photos for the site
  python3 desk/social.py og     <site-dir> <spec.json>
  python3 desk/social.py weekly <site-dir> <weekly-spec.json>

A spec is JSON:
  {"date": "2026-12-29",
   "stories": [{"id": "...", "sec": "الرئيس", "kick": "توجيهات",
                "h1": "سطر أول", "h2": "سطر تاني",
                "num": "١٩٠", "frac": "٩٤", "cap": "وصف صغير"}],
   "summary": {"title": "ملخص الثلاثاء ٢٩ ديسمبر",
               "rows": [["الرئيس", "عنوان قصير", "١٩٠ مترًا"], ...]}}

`num` is drawn as one big gold figure; `frac` (optional) makes it a decimal,
drawn as int + dot + fraction so Arabic-Indic digits read left to right.
No sources, no credits anywhere: the only signature is «إعداد: محمد خطاب».
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

BG, GOLD, RED, WHITE, GREY, DIM, DARK = (18,20,28), (214,174,104), (200,16,46), (247,247,249), (182,186,198), (142,147,161), (12,14,21)
FONTS = os.environ.get('KM_FONTS', '/tmp/f')
NEED = {'plex400.ttf': 'f-ibm-plex-sans-arabic-400-arabic.woff2',
        'plex500.ttf': 'f-ibm-plex-sans-arabic-500-arabic.woff2',
        'plex600.ttf': 'f-ibm-plex-sans-arabic-600-arabic.woff2',
        'plex700.ttf': 'f-ibm-plex-sans-arabic-700-arabic.woff2'}


def ensure_fonts(site):
    """PIL needs TTF; the site ships woff2. Convert once into FONTS."""
    missing = [t for t in NEED if not os.path.exists(os.path.join(FONTS, t))]
    if not missing:
        return
    os.makedirs(FONTS, exist_ok=True)
    from fontTools.ttLib import TTFont
    for ttf in missing:
        src = os.path.join(site, NEED[ttf])
        f = TTFont(src)
        f.flavor = None
        f.save(os.path.join(FONTS, ttf))


def F(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)

P7 = lambda s: F('plex700.ttf', s)
P6 = lambda s: F('plex600.ttf', s)
P5 = lambda s: F('plex500.ttf', s)
P4 = lambda s: F('plex400.ttf', s)


def ink(s, font, fill):
    tmp = Image.new('RGBA', (2400, 500), (0, 0, 0, 0))
    ImageDraw.Draw(tmp).text((40, 250), s, font=font, fill=fill, anchor='ls',
                             direction='rtl', language='ar', features=['kern'])
    bb = tmp.getbbox()
    return tmp.crop(bb)


def rounded(size, radius, fill):
    im = Image.new('RGBA', size, (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle([0, 0, size[0]-1, size[1]-1], radius=radius, fill=fill)
    return im


def cover(im, size):
    iw, ih = im.size
    tw, th = size
    s = max(tw/iw, th/ih)
    im2 = im.resize((max(1, int(iw*s+0.5)), max(1, int(ih*s+0.5))), Image.LANCZOS)
    x = (im2.width-tw)//2
    y = (im2.height-th)//2
    return im2.crop((x, y, x+tw, y+th))


class Card:
    def __init__(self, W, H, M=80):
        self.W, self.H, self.M = W, H, M
        im = Image.new('RGBA', (W, H), BG+(255,))
        d = ImageDraw.Draw(im)
        for y in range(H):
            t = y/H
            d.line([(0, y), (W, y)], fill=tuple(int(BG[i]*(1-t*0.55)+DARK[i]*(t*0.55)) for i in range(3))+(255,))
        d.rectangle([0, 0, W, 10], fill=RED+(255,))
        self.im = im

    def pr(self, rx, cy, s, font, fill):
        t = ink(s, font, fill)
        self.im.alpha_composite(t, (int(rx-t.width), int(cy-t.height/2)))
        return t

    def pl(self, lx, cy, s, font, fill):
        t = ink(s, font, fill)
        self.im.alpha_composite(t, (int(lx), int(cy-t.height/2)))
        return t

    def num(self, right_x, cy, ip, fp, font, fill, dot=0.055, dy=0.28):
        """int part on the LEFT of a drawn dot, fraction on the RIGHT."""
        ti, tf = ink(ip, font, fill), ink(fp, font, fill)
        gap, r = int(font.size*0.10), max(3, int(font.size*dot))
        self.im.alpha_composite(tf, (int(right_x-tf.width), int(cy-tf.height/2)))
        dcx = right_x-tf.width-gap-r
        ddy = cy+int(font.size*dy)
        ImageDraw.Draw(self.im).ellipse([dcx-r, ddy-r, dcx+r, ddy+r], fill=fill+(255,))
        self.im.alpha_composite(ti, (int(dcx-r-gap-ti.width), int(cy-ti.height/2)))

    def header(self, section, kicker=None):
        W, M = self.W, self.M
        d = ImageDraw.Draw(self.im)
        d.rectangle([W-M-8, 58, W-M, 130], fill=RED+(255,))
        self.pr(W-M-26, 94, 'كل مصر', P7(56), WHITE)
        t = ink(section, P6(30), WHITE)
        cw, ch = t.width+48, 58
        self.im.alpha_composite(rounded((cw, ch), 16, RED+(255,)), (M, 64))
        self.im.alpha_composite(t, (M+24, 64+(ch-t.height)//2))
        if kicker:
            self.pr(W-M-26, 172, kicker, P5(30), GOLD)

    def footer(self, y_line, y_text):
        W, M = self.W, self.M
        ImageDraw.Draw(self.im).line([(M, y_line), (W-M, y_line)], fill=(255, 255, 255, 30), width=2)
        self.pr(W-M, y_text, 'إعداد: محمد خطاب', P4(28), DIM)
        self.pl(M, y_text, 'كل مصر', P6(28), GOLD)

    def save(self, path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        self.im.convert('RGB').save(path, 'JPEG', quality=90, optimize=True)
        print('wrote', path)


def photo(site, src):
    return Image.open(os.path.join(site, src)).convert('RGB')


def feed_card(site, s, path):
    c = Card(1080, 1350)
    W, M = c.W, c.M
    c.header(s['sec'], s.get('kick'))
    c.im.paste(cover(photo(site, s['photo']), (W-2*M, 500)), (M, 215), rounded((W-2*M, 500), 26, (255, 255, 255, 255)))
    ImageDraw.Draw(c.im).rounded_rectangle([M, 215, W-M, 715], radius=26, outline=(255, 255, 255, 28), width=2)
    c.pr(W-M, 790, s['h1'], P7(62), WHITE)
    c.pr(W-M, 866, s['h2'], P7(62), WHITE)
    if s.get('frac'):
        c.num(W-M, 1030, s['num'], s['frac'], P7(140), GOLD)
    elif s.get('num'):
        c.pr(W-M, 1030, s['num'], P7(140), GOLD)
    c.pr(W-M, 1122, s['cap'], P5(34), GREY)
    c.footer(1240, 1290)
    c.save(path)


def site_card(site, s, path):
    """1200x900 (4:3) — the story photo on the site itself: hero, cards and blocks."""
    c = Card(1200, 900, M=56)
    W, M = c.W, c.M
    c.header(s['sec'], s.get('kick'))
    c.im.paste(cover(photo(site, s['photo']), (W-2*M, 392)), (M, 196), rounded((W-2*M, 392), 24, (255, 255, 255, 255)))
    ImageDraw.Draw(c.im).rounded_rectangle([M, 196, W-M, 588], radius=24, outline=(255, 255, 255, 28), width=2)
    c.pr(W-M, 648, s['h1'], P7(54), WHITE)
    c.pr(W-M, 704, s['h2'], P7(54), WHITE)
    if s.get('frac'):
        c.num(W-M, 800, s['num'], s['frac'], P7(88), GOLD)
    elif s.get('num'):
        c.pr(W-M, 800, s['num'], P7(88), GOLD)
    c.footer(836, 868)
    c.save(path)


def story_card(site, s, path):
    """1080x1920 — bottom 250px stays empty for the app's own buttons."""
    c = Card(1080, 1920)
    W, M = c.W, c.M
    c.header(s['sec'], s.get('kick'))
    c.im.paste(cover(photo(site, s['photo']), (W-2*M, 780)), (M, 225), rounded((W-2*M, 780), 30, (255, 255, 255, 255)))
    ImageDraw.Draw(c.im).rounded_rectangle([M, 225, W-M, 1005], radius=30, outline=(255, 255, 255, 28), width=2)
    c.pr(W-M, 1090, s['h1'], P7(78), WHITE)
    c.pr(W-M, 1188, s['h2'], P7(78), WHITE)
    if s.get('frac'):
        c.num(W-M, 1400, s['num'], s['frac'], P7(190), GOLD)
    elif s.get('num'):
        c.pr(W-M, 1400, s['num'], P7(190), GOLD)
    c.pr(W-M, 1520, s['cap'], P5(40), GREY)
    c.footer(1580, 1615)
    c.save(path)


def rows_card(title, sub, rows, path, W=1080, H=1350, label='ملخص اليوم'):
    c = Card(W, H)
    d = ImageDraw.Draw(c.im)
    c.header(label)
    c.pr(W-c.M, 200, title, P7(56), WHITE)
    c.pr(W-c.M, 258, sub, P5(30), GREY)
    n = len(rows)
    top, bottom = 302, (1200 if H < 1600 else 1560)
    step = (bottom-top)//n
    rh = step-18
    y = top
    for i, row in enumerate(rows, 1):
        sec, head = row[0], row[1]
        val = row[2] if len(row) > 2 else ''
        c.im.alpha_composite(rounded((W-2*c.M, rh), 18, (255, 255, 255, 12)), (c.M, y))
        cy = y+rh//2
        c.pr(W-c.M-20, cy, f'{i:02d}', P7(28), (255, 255, 255, 70))
        st = ink(sec, P6(23), WHITE)
        chw = st.width+26
        chip_x = W-c.M-56-chw
        c.im.alpha_composite(rounded((chw, 38), 12, RED+(240,)), (chip_x, cy-19))
        c.im.alpha_composite(st, (chip_x+13, cy-st.height//2))
        vx, vw = c.M+22, 0
        if isinstance(val, (list, tuple)):
            ip, fp = val
            ti, tf = ink(ip, P7(36), GOLD), ink(fp, P7(36), GOLD)
            c.im.alpha_composite(ti, (vx, cy-ti.height//2))
            dcx = vx+ti.width+7
            d.ellipse([dcx-3, cy+6, dcx+3, cy+12], fill=GOLD+(255,))
            c.im.alpha_composite(tf, (dcx+7, cy-tf.height//2))
            vw = ti.width+tf.width+14
        elif val:
            vt = ink(val, P7(36), GOLD)
            c.im.alpha_composite(vt, (vx, cy-vt.height//2))
            vw = vt.width
        avail = (chip_x-18)-(vx+(vw+26 if vw else 0))
        fs, f = 34, P6(34)
        while ink(head, f, WHITE).width > avail and fs > 18:
            fs -= 2
            f = P6(fs)
        c.pr(chip_x-18, cy, head, f, WHITE)
        y += step
    c.footer(1240 if H < 1600 else 1590, 1290 if H < 1600 else 1628)
    c.save(path)


def og_card(site, s, path):
    """1200x630 landscape share card: photo on the right, dark panel on the left."""
    W, H = 1200, 630
    im = Image.new('RGBA', (W, H), BG+(255,))
    pw = 520
    im.paste(cover(photo(site, s['photo']), (pw, H)), (W-pw, 0))
    grad = Image.new('RGBA', (pw, H))
    gd = ImageDraw.Draw(grad)
    for x in range(pw):
        gd.line([(x, 0), (x, H)], fill=BG+(int(255*(1-x/pw)*0.95),))
    im.alpha_composite(grad, (W-pw, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 8], fill=RED+(255,))
    M = 56
    d.rectangle([W-pw-M-6, 42, W-pw-M, 96], fill=RED+(255,))
    # logo sits on the photo's left edge, over the gradient
    def pr(rx, cy, s_, font, fill):
        t = ink(s_, font, fill)
        im.alpha_composite(t, (int(rx-t.width), int(cy-t.height/2)))
    pr(W-pw-M-24, 68, 'كل مصر', P7(42), WHITE)
    st = ink(s['sec'], P6(24), WHITE)
    im.alpha_composite(rounded((st.width+40, 46), 12, RED+(255,)), (M, 46))
    im.alpha_composite(st, (M+20, 46+(46-st.height)//2))
    maxw = W-pw-40-M
    fh = 56
    while max(ink(s['h1'], P7(fh), WHITE).width, ink(s['h2'], P7(fh), WHITE).width) > maxw and fh > 30:
        fh -= 2
    pr(W-pw-40, 168, s['h1'], P7(fh), WHITE)
    pr(W-pw-40, 168+fh+8, s['h2'], P7(fh), WHITE)
    if s.get('frac'):
        ti, tf = ink(s['num'], P7(96), GOLD), ink(s['frac'], P7(96), GOLD)
        right = W-pw-40
        im.alpha_composite(tf, (right-tf.width, 330-tf.height//2))
        dcx = right-tf.width-10-5
        d.ellipse([dcx-5, 348, dcx+5, 358], fill=GOLD+(255,))
        im.alpha_composite(ti, (dcx-10-ti.width, 330-ti.height//2))
    else:
        pr(W-pw-40, 330, s['num'], P7(96), GOLD)
    pr(W-pw-40, 420, s['cap'], P5(30), GREY)
    pr(W-pw-40, 570, 'إعداد: محمد خطاب', P4(24), DIM)
    t = ink('كل مصر', P6(24), GOLD)
    im.alpha_composite(t, (M, 570-t.height//2))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.convert('RGB').save(path, 'JPEG', quality=88, optimize=True)
    print('wrote', path)


def main():
    mode, site, spec_path = sys.argv[1], sys.argv[2], sys.argv[3]
    ensure_fonts(site)
    spec = json.load(open(spec_path, encoding='utf-8'))
    date = spec['date']
    social = os.path.join(site, 'social', date)
    if mode == 'daily':
        # fixed names so the Facebook agent can fetch them unattended:
        # 01-<slug>.jpg, 02-<slug>.jpg … and the infographic last as NN-summary.jpg
        n = 0
        for s in spec['stories']:
            n += 1
            feed_card(site, s, os.path.join(social, '%02d-%s.jpg' % (n, s['id'])))
        sm = spec['summary']
        rows_card(sm['title'], sm.get('sub', 'أهم أخبار اليوم في صورة واحدة'), sm['rows'],
                  os.path.join(social, '%02d-summary.jpg' % (n+1)))
        if os.environ.get('KM_STORIES') == '1':   # 9:16 versions: only when asked
            story_dir = os.environ.get('KM_STORY_DIR', '/downloads/social/'+date)
            for i, s in enumerate(spec['stories'], 1):
                story_card(site, s, os.path.join(story_dir, 'story-%s.jpg' % s['id']))
            rows_card(sm['title'], sm.get('sub', 'أهم أخبار اليوم في صورة واحدة'), sm['rows'],
                      os.path.join(story_dir, 'story-summary.jpg'), 1080, 1920)
    elif mode == 'site':
        # 4:3 versions used as the story photo on the site itself
        n = 0
        for s in spec['stories']:
            n += 1
            site_card(site, s, os.path.join(social, '%02d-%s-site.jpg' % (n, s['id'])))
    elif mode == 'og':
        for s in spec['stories']:
            og_card(site, s, os.path.join(site, 'og', s['id']+'.jpg'))
    elif mode == 'weekly':
        wk = spec['weekly']
        rows_card(wk['title'], wk.get('sub', 'أهم أخبار الأسبوع في صورة واحدة'), wk['rows'],
                  os.path.join(social, 'weekly.jpg'), 1080, 1350, label='ملخص الأسبوع')
        rows_card(wk['title'], wk.get('sub', 'أهم أخبار الأسبوع في صورة واحدة'), wk['rows'],
                  os.path.join(os.environ.get('KM_STORY_DIR', '/downloads/social/'+date), 'story-weekly.jpg'),
                  1080, 1920, label='ملخص الأسبوع')
        for s in wk['carousel']:
            feed_card(site, s, os.path.join(social, 'week-'+s['id']+'.jpg'))
    else:
        sys.exit('unknown mode: ' + mode)


if __name__ == '__main__':
    main()
