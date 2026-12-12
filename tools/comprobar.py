"""Verifica archivos antes de publicar. Con --externos comprueba destinos públicos."""
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
import sys,os
from urllib.parse import urlsplit,unquote
from urllib.request import urlopen,Request
from urllib.error import HTTPError

class Page(HTMLParser):
    def __init__(self,path):
        super().__init__()
        self.ids=set()
        self.urls=set()
        self.path=path
        self.feed(path.read_text())
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if 'id' in attrs:
            if attrs['id'] in self.ids:
                raise ValueError(f"{self.path} id duplicado {attrs['id']}")
            self.ids.add(attrs['id'])
        for key in ('href','src'):
            if attrs.get(key):
                self.urls.add(attrs[key])
        if 'srcset' in attrs:
            self.urls.update(part.strip().split()[0] for part in attrs['srcset'].split(','))
        if attrs.get('property')=='og:image':
            self.urls.add(attrs['content'])

def external(url):
    try:
        with urlopen(Request(url,headers={'User-Agent':'UnBesitoMas-LinkCheck/1.0'}),timeout=10) as response:
            response.read(64)
    except HTTPError as exc:
        if exc.code in (404,410):
            print(f'Revisar {exc.code} {url}')
            return False
        print(f'Sin confirmar {exc.code} {url}')
    except (OSError,ValueError) as exc:
        print(f'Sin confirmar {url} {exc}')
    return True

def check(only=None):
    os.chdir(Path(__file__).resolve().parents[1])
    pages={f:Page(f) for f in Path('.').glob('*.html')}
    remote=set()
    for path,page in pages.items():
        for url in page.urls:
            u=urlsplit(url)
            if u.hostname and u.hostname!='jesseyjoyesp.github.io':
                if u.scheme=='https' and u.hostname not in ('wa.me','twitter.com','www.facebook.com'):
                    remote.add(url)
                continue
            if u.scheme not in ('','https'):continue
            local=Path(unquote(u.path).lstrip('/') or 'index.html') if u.path else path
            if not local.is_file() or (u.fragment and local in pages and unquote(u.fragment) not in pages[local].ids):
                raise ValueError(f'{path} → {url}')
    print(f'{len(pages)} páginas comprobadas')
    if only=='--externos':
        with ThreadPoolExecutor(4) as pool:
            failures=list(pool.map(external,sorted(remote)))
        if not all(failures):raise SystemExit(1)

if __name__=='__main__':
    check(sys.argv[1] if len(sys.argv)>1 else None)
