# Imagen de vista previa 1200x630 con foto real + texto
from PIL import Image, ImageDraw, ImageFont, ImageOps
im = ImageOps.fit(Image.open('img/hero.jpg').convert('RGB'), (1200, 630), centering=(0.5, 0.12))
ov = Image.new('RGBA', (1200, 630), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
for y in range(250, 630):
    d.line([(0, y), (1200, y)], fill=(11, 49, 64, int(235 * (y - 250) / 380)))
im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB'); d = ImageDraw.Draw(im)
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
d.text((50, 425), 'Mi Cita en 48 Horas', font=ImageFont.truetype(B, 76), fill='#ffc233')
d.text((52, 515), 'Más de 62 años: la EPS tiene un plazo', font=ImageFont.truetype(R, 40), fill='white')
d.text((52, 572), 'mi-cita-en-48-horas.netlify.app', font=ImageFont.truetype(B, 28), fill='#fde68a')
im.save('img/og.jpg', quality=88)
