#!/usr/bin/env python3
"""Gera a versão do Strix FPS para a CrazyGames, sem mexer no site.

    python3 tools/crazygames.py            -> dist/crazygames/ e dist/strix-fps-crazygames.zip

Parte dos mesmos arquivos do site (index.html, js/, css/...) e aplica o que a CrazyGames pede:
SDK deles, sem login por e-mail, sem botão de tela cheia, sem conversa por texto e em inglês
(português para quem usa o site deles em português). O que é só dessa versão fica em crazygames/.

Se o jogo mudar e um trecho trocado aqui não existir mais, ou se sobrar texto em português
na versão em inglês, o script para e diz onde. Traduções: crazygames/ingles.json.
"""
import json
import re
import shutil
import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CG = RAIZ / 'crazygames'
SAIDA = RAIZ / 'dist' / 'crazygames'
ZIP = RAIZ / 'dist' / 'strix-fps-crazygames.zip'
SDK = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'
FORA = {'account.js', 'pwa.js'}  # login por e-mail e instalação do app
LIMITE_CELULAR = 20 * 1024 * 1024  # download inicial para aparecer na página inicial do celular

# trocas no código: arquivo -> [(regex, novo texto)]; cada uma precisa achar o trecho
TROCAS = {
    'base.js': [(r"nick:'Jogador'", 'nick:CG.nick')],
    'audio.js': [(r'S\.vol\b', 'CG.vol()')],
    'settings.js': [(r"\(S\.touch==0&&(\(matchMedia.*?\.matches\)\))\)", r'(S.touch==0&&CG.toque(\1))')],
    # Ctrl+W fecha a aba: agachar fica só no C
    'player.js': [(r"\|\|\(KB\.crouch=='KeyC'&&K\.ControlLeft\)", '')],
    'main.js': [
        (r"\|\|'Jogador'", '||CG.nick'),
        # tela cheia é da CrazyGames; e a partida começa direto, sem a tela de "buscando servidor"
        (r"if\(TOUCH&&document\.documentElement\.requestFullscreen.*?\n\$\('menu'\)\.classList\.remove\('on'\);.*?\n.*?\},450\)\}",
         "$('menu').classList.remove('on');start()}"),
        (r"document\.querySelectorAll\('\.fs'\)[^\n]*\n", ''),
        (r"new URLSearchParams\(location\.search\)\.get\('sala'\)", 'CG.convite()'),
    ],
    # Battle Royale e Treino: já entra jogando; se o navegador negar o mouse, a pausa continua na tela
    'modes.js': [(r"(if\(m!='tac'&&m!='duel'\))\$\('pause'\)\.classList\.add\('on'\)", r"\1{$('pause').classList.add('on');lockPtr()}")],
    'online.js': [
        (r"\$\('nick'\)\.value\|\|'Jogador'", "$('nick').value||CG.nick"),
        (r"cpy\(location\.origin\+location\.pathname\+'\?sala='\+ONL\.code\)", 'CG.link(ONL.code).then(cpy)'),
        (r'const cpy=[^\n]*', 'const cpy=CG.copiar;'),
        (r"function sendChat\(v\)\{[^\n]*\}", 'function sendChat(){}'),
        (r"case 'chat':.*?return 1;", "case 'chat':return 1;"),
    ],
    'shop.js': [(r'Convidado: salvo só neste aparelho', 'Seu progresso é salvo automaticamente')],
}
TROCAS_HTML = [
    (r'<button class="fs">.*?</button>', ''),
    (r'<div class="accrow">.*?</div>', ''),
    (r'<button id="(?:rkb|unb|tgb|inst)".*?</button>', ''),
    (r'<div id="(?:unm|npw|tgs|rk|acc|noth)" class="ov"[^\n]*\n', ''),
    (r'<div id="sav".*?</button></div></div>', ''),
    (r'<a href="https://mattflat[^>]*>(.*?)</a>', r'\1'),
    (r'C/Ctrl agachar', 'C agachar'),
]

# palavras sem acento que denunciam texto que ficou em português
COMUNS = ('Abates?|Arma|Baixo|Compra|Comprar|Entrar|Escolha|Faca|Fechar|Jogador|Jogar|Mapa|Moedas|moedas|Mortes|Nenhum|'
          'Partida|partida|Pegou|Placar|Rodada|rodada|Sair|Sala|Segure|Tempo|Toque|Vida|Voltar|Zona')


def erro(t):
    sys.exit('ERRO: ' + t)


def troca(texto, regras, onde):
    for rx, novo in regras:
        texto, n = re.subn(rx, novo, texto, flags=re.S)
        if not n:
            erro(f'{onde}: não achei o trecho {rx!r}. O jogo mudou; ajuste tools/crazygames.py.')
    return texto


def traduz(texto, dic, onde):
    """Troca tudo numa passada só (o mais longo primeiro). Texto inteiro entre aspas tem prioridade."""
    alvo = {}
    for pt, en in dic.items():
        achou = False
        if onde != 'index.html':
            for a in "'\"":
                if a + pt + a in texto:
                    alvo[a + pt + a] = a + en.replace(a, '\\' + a) + a
                    achou = True
        if not achou:
            if pt not in texto:
                erro(f'{onde}: a tradução de {pt!r} não é mais usada. Ajuste crazygames/ingles.json.')
            alvo[pt] = en
    rx = '|'.join(re.escape(k) for k in sorted(alvo, key=len, reverse=True))
    return re.sub(rx, lambda m: alvo[m[0]], texto) if rx else texto


def confere(texto, onde):
    limpo = re.sub(r'/\*.*?\*/|^\s*//[^\n]*', '', texto, flags=re.S | re.M)
    limpo = re.sub(r'console\.\w+\([^)]*\)', '', limpo)
    sobra = [m[0] for m in re.finditer(r'[^\'"`<>\n]{0,40}(?:[À-ÖØ-öø-ÿ]|\b(?:' + COMUNS + r')\b)[^\'"`<>\n]{0,40}', limpo)]
    if sobra:
        erro(f'{onde}: texto sem tradução em crazygames/ingles.json: {sobra[:5]}')


def grava(rel, texto):
    p = SAIDA / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(texto, encoding='utf-8')


def main():
    if SAIDA.exists():
        shutil.rmtree(SAIDA)
    html = (RAIZ / 'index.html').read_text(encoding='utf-8')
    versao = re.search(r"VER='([^']+)'", (RAIZ / 'js/account.js').read_text(encoding='utf-8'))[1]
    dic = json.loads((CG / 'ingles.json').read_text(encoding='utf-8'))

    corpo = re.search(r'<body>\n?(.*?)<script src="three\.min\.js">', html, re.S)[1]
    corpo = troca(corpo, TROCAS_HTML, 'index.html')
    ordem = re.findall(r'<script src="js/([\w-]+\.js)"></script>', html)
    if not FORA <= set(ordem):
        erro('index.html: a lista de scripts mudou.')

    fontes = {}
    for f in ordem:
        if f == 'pwa.js':
            continue
        if f == 'account.js':
            fontes['conta.js'] = (CG / 'conta.js').read_text(encoding='utf-8').replace('{{VER}}', versao)
            continue
        t = (RAIZ / 'js' / f).read_text(encoding='utf-8')
        fontes[f] = troca(t, TROCAS.get(f, []), f).replace('localStorage', 'CG.guarda')
    fontes['ajustes.js'] = (CG / 'ajustes.js').read_text(encoding='utf-8')

    for lg in ('en', 'pt'):
        tela = corpo
        if lg == 'en':
            tela = traduz(tela, dic['index.html'], 'index.html')
            confere(tela, 'index.html')
        grava(f'js/{lg}/tela.js', 'document.body.insertAdjacentHTML("afterbegin",' + json.dumps(tela, ensure_ascii=False) + ');\n')
        for f, t in fontes.items():
            if lg == 'en':
                t = traduz(t, dic.get(f, {}), f)
                confere(t, f)
            grava(f'js/{lg}/{f}', t)

    arquivos = ['three.min.js', 'peerjs.min.js', 'js/*/tela.js'] + [f'js/*/{f}' for f in fontes]
    grava('index.html', f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Strix FPS</title>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<link rel="icon" href="icon-192.png"><link rel="preload" href="three.min.js" as="script">
<link rel="stylesheet" href="css/style.css"><link rel="stylesheet" href="css/cg.css">
<script src="{SDK}"></script>
</head><body>
<div id="cgl"><img src="icon-192.png" alt="Strix FPS"><span id="cgt">Loading...</span><div><i id="cgp"></i></div></div>
<script>const CG_ARQ={json.dumps(arquivos)};</script>
<script src="cg.js"></script>
</body></html>
''')
    for a in ('three.min.js', 'icon-192.png'):
        shutil.copy(RAIZ / a, SAIDA / a)
    for a in ('peerjs.min.js', 'cg.js'):
        shutil.copy(CG / a, SAIDA / a)
    for d in ('css', 'fontes', 'mapas', 'modelos', 'sfx'):
        shutil.copytree(RAIZ / d, SAIDA / d)
    # a janela mais comum deles (907x510) usa o menu compacto, que cabe sem rolar
    css = (SAIDA / 'css/style.css').read_text(encoding='utf-8')
    grava('css/style.css', troca(css, [(r'max-height: ?480px', 'max-height:530px'), (r'min-height: ?481px', 'min-height:531px')], 'style.css'))
    shutil.copy(CG / 'cg.css', SAIDA / 'css' / 'cg.css')

    lista = sorted(p for p in SAIDA.rglob('*') if p.is_file())
    total = sum(p.stat().st_size for p in lista)
    if total > LIMITE_CELULAR:
        erro(f'{total / 1e6:.1f} MB: passou dos 20 MB que a página inicial do celular aceita.')
    ZIP.unlink(missing_ok=True)
    with zipfile.ZipFile(ZIP, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in lista:
            z.write(p, p.relative_to(SAIDA).as_posix())
    print(f'{len(lista)} arquivos, {total / 1e6:.1f} MB ({ZIP.stat().st_size / 1e6:.1f} MB no zip): {ZIP}')


if __name__ == '__main__':
    main()
