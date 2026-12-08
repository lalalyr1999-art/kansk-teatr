from pathlib import Path
import json
from bs4 import BeautifulSoup
from PIL import Image

root = Path(__file__).resolve().parents[1]
docs = json.loads((root / 'src/data/documents.json').read_text(encoding='utf-8'))
assert len(docs) == 48, f'Ожидалось 48 документов, получено {len(docs)}'
assert len({item['url'] for item in docs}) == len(docs), 'Повторяются ссылки документов'
for item in docs:
    path = root / 'public' / item['url'].lstrip('/')
    assert path.is_file(), f'Нет файла: {path}'
    assert path.stat().st_size == item['bytes'], f'Размер не совпадает: {item["url"]}'

for name in ('studio-regulation.pdf', 'volunteer-regulation.pdf', 'volunteer-application.pdf'):
    path = root / 'public/docs/youth' / name
    assert path.is_file() and path.stat().st_size > 0, f'Нет молодёжного документа: {name}'

videos = sorted((root / 'public/video/shows').glob('*.mp4'))
assert len(videos) == 6, f'Ожидалось 6 видео, получено {len(videos)}'
assert all(path.stat().st_size > 0 for path in videos), 'Пустое видео'

pages = ['index.html', 'spektakli.html', 'artisty.html', 'artist.html', 'teatr.html', 'zritelyam.html', 'molodezh.html', 'info.html', 'news.html', 'documents.html', 'privacy.html', 'leader.html', 'show.html']
for name in pages:
    soup = BeautifulSoup((root / 'dist' / name).read_text(encoding='utf-8'), 'html.parser')
    assert soup.find('meta', attrs={'name': 'viewport'}), f'Нет viewport: {name}'
    assert soup.find('link', rel='canonical'), f'Нет canonical: {name}'
    assert soup.find('meta', attrs={'name': 'description', 'content': True}), f'Нет description: {name}'
    for prop in ('og:title', 'og:description', 'og:image'):
        tag = soup.find('meta', attrs={'property': prop, 'content': True})
        assert tag, f'Нет {prop}: {name}'
        if prop == 'og:image':
            assert tag['content'] == 'https://lalalyr1999-art.github.io/kansk-teatr/img/og.jpg', f'Неверный OG image: {name}'
    assert soup.find('meta', attrs={'name': 'twitter:card', 'content': 'summary_large_image'}), f'Нет Twitter card: {name}'

with Image.open(root / 'public/img/og.jpg') as image:
    assert image.size == (1200, 630), f'Неверный размер OG image: {image.size}'

sitemap = (root / 'public/sitemap.xml').read_text(encoding='utf-8')
assert 'https://lalalyr1999-art.github.io/kansk-teatr/molodezh.html' in sitemap, 'Молодёжной страницы нет в sitemap'

forbidden = ['теата', 'о назначение', 'о внесение', 'Лобозбров', 'II-ой', 'Нам 120 лет', 'с премьеры «Женитьба»', 'Демонстрационная схема', 'даты и цены демонстрационные', 'Полное описание этого спектакля']
scan_files = [root / name for name in pages if (root / name).is_file()]
scan_files += list((root / 'src').rglob('*.js')) + list((root / 'src').rglob('*.json'))
for path in scan_files:
    text = path.read_text(encoding='utf-8')
    for phrase in forbidden:
        assert phrase not in text, f'Старый текст «{phrase}»: {path.relative_to(root)}'

print(json.dumps({'documents': len(docs), 'videos': len(videos), 'seo_pages': len(pages), 'og_image': [1200, 630], 'forbidden_text': 'not found', 'status': 'OK'}, ensure_ascii=False))
