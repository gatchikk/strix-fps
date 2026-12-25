#!/usr/bin/env python3
"""Cria do zero todos os sons da versão CrazyGames. Nenhuma gravação é usada: tudo sai das contas abaixo.

    pip install numpy scipy     (e ffmpeg com libmp3lame)
    python3 tools/sons.py       -> crazygames/sons/sons.mp3 e crazygames/sons/sons.json

Os sons ficam num arquivo só, um depois do outro; o sons.json diz onde cada um começa e quanto dura.
No comecinho há um estalo de referência: alguns navegadores atrasam o mp3 em alguns milissegundos,
e o jogo usa esse estalo para acertar o começo de todos.

Tiros e explosões são montados em camadas, como no estúdio: onda de choque, estalo, corpo grave,
peças de metal da arma e o eco do lugar. Cada tiro tem variações para não soar repetido.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
SAIDA = Path(__file__).resolve().parent.parent / 'crazygames' / 'sons'
SINAL = .05  # posição (s) do estalo de referência
FAIXAS = [(40, 90), (90, 180), (180, 360), (360, 720), (720, 1440), (1440, 2880), (2880, 5760), (5760, 11500), (11500, 18000)]


# ---------------------------------------------------------------- ferramentas
def eixo(d):
    return np.arange(int(d * SR)) / SR


def db(x):
    return 10 ** (x / 20)


def filtra(x, tipo, f, ordem=2):
    return sosfilt(butter(ordem, f, tipo, fs=SR, output='sos'), x, axis=-1)


def soma(base, x, t0=0., g=1.):
    """Mistura x em base a partir de t0, cortando o que passar do fim."""
    i = int(t0 * SR)
    n = min(base.shape[-1] - i, x.shape[-1])
    if n > 0:
        base[..., i:i + n] += g * x[..., :n]
    return base


def pontas(x, entra=.0005, sai=.03):
    n, m = max(1, int(entra * SR)), max(1, int(sai * SR))
    x = x.copy()
    x[..., :n] *= np.linspace(0, 1, n)
    x[..., -m:] *= np.linspace(1, 0, m) ** 2
    return x


def ruido_faixas(r, d, niveis, quedas, ataque=.0003):
    """Ruído em 9 faixas, cada uma com volume (dB) e queda (s) próprios: o agudo some antes do grave."""
    t = eixo(d)
    out = np.zeros(len(t))
    for (a, b), n, q in zip(FAIXAS, niveis, quedas):
        if n <= -60:
            continue
        x = filtra(r.standard_normal(len(t) + 2000), 'bandpass', (a, b))[2000:]
        out += x / (np.std(x) + 1e-9) * db(n) * np.exp(-t / q)
    return out * np.minimum(1, t / ataque)


def choque(d, tp, b=1.):
    """Onda de choque (Friedlander): sobe na hora, cai abaixo de zero e volta."""
    t = eixo(d)
    return (1 - t / tp) * np.exp(-b * t / tp)


def baque(d, f0, f1, desce, queda):
    """Pancada grave: tom que desce rápido de f0 para f1."""
    t = eixo(d)
    f = f1 + (f0 - f1) * np.exp(-t / desce)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / queda) * np.minimum(1, t / .001)


def metal(r, d, fmin, fmax, n, queda, estalo=.6):
    """Batida de metal: ressonâncias fora de harmonia, as agudas somem antes, mais o estalo do contato."""
    t = eixo(d)
    out = np.zeros(len(t))
    for f in np.exp(r.uniform(np.log(fmin), np.log(fmax), n)):
        q = queda * (fmin / f) ** .5 * r.uniform(.6, 1.3)
        out += r.uniform(.4, 1) * np.sin(2 * np.pi * f * t + r.uniform(0, 6.28)) * np.exp(-t / q)
    out /= np.sqrt(n)
    x = filtra(r.standard_normal(len(t)), 'bandpass', (fmin, min(16000, fmax * 2)))
    return (out + estalo * x / np.std(x) * np.exp(-t / .0025)) * np.minimum(1, t / .0002)


def sopro(r, d, f, vol, res=1.2):
    """Ruído por um filtro que se move (assobio do ar). f e vol: listas de (tempo 0..1, valor)."""
    t = np.linspace(0, 1, int(d * SR))
    fc = np.exp(np.interp(t, [p[0] for p in f], np.log([p[1] for p in f])))
    x = r.standard_normal(len(t))
    g = np.tan(np.pi * np.minimum(fc, SR * .45) / SR)
    out = np.empty(len(t))
    a = b = 0.
    k = 1 / res
    for i in range(len(t)):
        gi = g[i]
        h = (x[i] - (gi + k) * a - b) / (1 + gi * (gi + k))
        bp = gi * h + a
        a = gi * h + bp
        lp = gi * bp + b
        b = gi * bp + lp
        out[i] = bp
    e = np.interp(t, [p[0] for p in vol], [p[1] for p in vol])
    return out / (np.std(out) + 1e-9) * e


def migalhas(r, d, n, fmin, fmax, forma):
    """Muitos estalinhos soltos (areia, cascalho, destroços). forma(u) = chance ao longo do tempo."""
    out = np.zeros(int(d * SR))
    u = r.uniform(0, 1, n * 8)
    u = u[r.uniform(0, 1, n * 8) < forma(u)][:n]
    for x in u:
        f = np.exp(r.uniform(np.log(fmin), np.log(fmax)))
        q = r.uniform(.0008, .006) * (2000 / f) ** .4
        t = eixo(q * 7)
        soma(out, np.sin(2 * np.pi * f * t + r.uniform(0, 6.28)) * np.exp(-t / q) * np.minimum(1, t / .0002), x * d * .97, r.uniform(.15, 1) ** 2)
    return out


def ambiente(r, d, t60, pre=.012, batidas=7, agudo=0.):
    """Resposta de um lugar aberto entre prédios: batidas nas paredes e depois o eco difuso, em estéreo."""
    q = t60 / 6.9
    quedas = [q * k for k in (1.15, 1.2, 1.1, 1, .85, .65, .42, .24, .14)]
    niveis = [-9, -5, -3, -3, -5, -9 + agudo, -15 + agudo, -24 + agudo, -36 + agudo]
    ir = np.zeros((2, int(d * SR)))
    n = int(pre * SR)
    for c in range(2):
        x = ruido_faixas(r, d - pre, niveis, quedas, .02)
        ir[c, n:n + len(x)] = x[:ir.shape[1] - n] * .035
    for i in range(batidas):
        t0, lado = pre + r.uniform(0, 1) ** 1.6 * .19, r.uniform(-.8, .8)
        eco = filtra(np.r_[1., np.zeros(900)], 'lowpass', r.uniform(1400, 5200), 1) * 3.2 * np.exp(-t0 / .11) * r.choice([-1, 1])
        soma(ir[0], eco, t0, np.sqrt((1 - lado) / 2))
        soma(ir[1], eco, t0 + .0004 * lado + .0004, np.sqrt((1 + lado) / 2))
    return ir


def com_eco(seco, ir, nivel):
    """Junta o som seco (no centro) com o eco dele no lugar."""
    m = fftconvolve(ir, np.broadcast_to(seco, (2, len(seco))), axes=1)[:, :len(seco)]
    return seco + m * nivel * np.sqrt(np.sum(seco ** 2) / (np.sum(m ** 2) / 2 + 1e-12))


def aperta(x, forca):
    """Saturação suave: é o que dá a sensação de volume e peso."""
    return np.tanh(x / np.max(np.abs(x)) * forca) / np.tanh(forca)


def equilibra(x, grave, medio, agudo):
    """Ajusta o tom em dB: grave (<230 Hz), médio (550 a 2200 Hz) e agudo (>2200 Hz).
    Caixa de notebook e celular não toca grave: sem isso o tiro some nelas."""
    g = filtra(x, 'lowpass', 230, 1)
    m = filtra(filtra(x, 'highpass', 550, 1), 'lowpass', 2200, 1)
    a = filtra(x, 'highpass', 2200, 1)
    return x + (db(grave) - 1) * g + (db(medio) - 1) * m + (db(agudo) - 1) * a


def sala(r, x, t60=.35, nivel=.25, cauda=.3):
    x = np.r_[x, np.zeros(int(cauda * SR))]
    return com_eco(x, ambiente(r, t60 * 1.1, t60, .006, 5, 6), nivel)


# ---------------------------------------------------------------- armas de fogo
ARMAS = {
    # dur, choque(ms), níveis por faixa (dB), quedas por faixa (ms), baque(f0,f1,queda ms,vol), metal(quando ms, vol), eco(t60, nível), força
    'pis': (.75, .45, (-14, -4, 0, 1, 2, 1, -1, -4, -12), (30, 28, 24, 20, 15, 11, 8, 6, 4), (210, 85, 34, .9), (38, .20), (.75, .34), 3.4),
    'hp': (1.05, .8, (-4, 2, 3, 2, 1, 0, -2, -5, -12), (60, 52, 40, 30, 22, 15, 11, 8, 5), (165, 58, 62, 1.35), (55, .16), (1.05, .42), 4.6),
    'smg': (.5, .36, (-18, -6, 0, 2, 3, 2, 0, -3, -11), (22, 21, 18, 15, 11, 8, 6, 5, 3), (230, 100, 24, .75), (26, .26), (.55, .26), 3.2),
    'm4': (.7, .5, (-12, -2, 0, 1, 2, 3, 2, -2, -9), (34, 32, 27, 21, 15, 11, 8, 6, 4), (190, 72, 36, 1.), (34, .20), (.8, .32), 4.),
    'ak': (.8, .7, (-6, 2, 3, 3, 2, 0, -2, -5, -13), (46, 42, 35, 27, 19, 13, 9, 7, 4), (165, 58, 48, 1.3), (40, .26), (.9, .35), 4.6),
    'lmg': (.75, .75, (-5, 2, 3, 2, 2, 1, -1, -4, -12), (44, 40, 32, 25, 18, 13, 9, 7, 4), (155, 56, 44, 1.3), (32, .34), (.85, .32), 4.8),
    'sg': (1.25, 1.3, (0, 5, 5, 4, 2, 0, -2, -6, -13), (85, 74, 58, 44, 32, 22, 15, 10, 6), (140, 44, 85, 1.7), (0, 0), (1.15, .42), 5.4),
    'snp': (1.7, .8, (-3, 2, 3, 2, 2, 2, 1, -2, -8), (80, 70, 55, 40, 28, 18, 12, 9, 6), (150, 48, 78, 1.5), (0, 0), (1.8, .60), 5.2),
    'brt': (2.1, 1.7, (3, 6, 5, 4, 2, 1, 0, -4, -11), (130, 110, 85, 60, 42, 27, 17, 11, 7), (125, 36, 125, 2.), (0, 0), (2.2, .66), 6.4),
}


def tiro(r, dur, tp, niveis, quedas, bq, mt, eco, forca):
    v = lambda x, p=.07: x * r.uniform(1 - p, 1 + p)
    niveis = [n + r.uniform(-1, 1) for n in niveis]
    corpo = ruido_faixas(r, dur, niveis, [v(q) / 1000 for q in quedas])
    corpo *= 1 / np.max(np.abs(corpo))
    onda = choque(dur, v(tp) / 1000)
    # segundo pico: o gás que sai do cano logo depois da bala
    onda = soma(onda, choque(dur, v(tp) * 1.8 / 1000), v(.0021, .25), -.55)
    estalo = filtra(r.standard_normal(int(dur * SR)), 'highpass', 2200) * np.exp(-eixo(dur) / .0022)
    x = 1.1 * onda + 1. * corpo + .22 * estalo
    x = soma(x, baque(dur, v(bq[0]), v(bq[1]), .016, bq[2] / 1000), .0006, .62 * bq[3])
    x = aperta(equilibra(x, -10, 6, 5), forca)
    x = equilibra(x, -4, 4, 4)
    if mt[1]:
        soma(x, metal(r, .12, 1300, 7500, 9, .02), v(mt[0]) / 1000, mt[1] * .45)
        soma(x, metal(r, .09, 900, 5200, 7, .014), v(mt[0]) / 1000 * 1.75, mt[1] * .32)
    x = com_eco(x, filtra(ambiente(r, eco[0] * 1.1, eco[0]), 'highpass', 170, 1), eco[1])
    x = filtra(x, 'highpass', 45)
    return pontas(aperta(x, 1.3), .0001, .25 * dur)


# ---------------------------------------------------------------- manuseio das armas
def pano(r, d, vol=.05):
    t = eixo(d)
    p = np.interp(t, np.linspace(0, d, 9), np.r_[0, r.uniform(.1, 1, 7), 0])
    return filtra(r.standard_normal(len(t)), 'bandpass', (500, 4200)) * p * vol


def raspa(r, d, fmin, fmax, vol):
    """Metal deslizando sobre metal."""
    t = np.linspace(0, 1, int(d * SR))
    return filtra(r.standard_normal(len(t)), 'bandpass', (fmin, fmax)) * np.sin(np.pi * t ** .7) * (1 + .5 * np.sin(2 * np.pi * t * d * r.uniform(90, 140))) * vol


def trava(r, vol=1., f=2400):
    return metal(r, .06, f, f * 3.4, 8, .009, .8) * vol


def encaixe(r, vol=1., f=420):
    """Peça pesada batendo no lugar: metal grave + baque da mão."""
    x = metal(r, .16, f, f * 9, 12, .022, .5)
    return soma(x, baque(.12, 210, 105, .012, .022), 0, .9) * vol


def recarga(r, tipo):
    d = {'rif': 1.55, 'pis': 1.5, 'sg': 1.55, 'snp': 2.45}[tipo]
    x = pano(r, d)
    if tipo == 'rif':
        soma(x, trava(r, .5), .10); soma(x, raspa(r, .12, 900, 5000, .22), .13); soma(x, encaixe(r, .22, 600), .24)
        soma(x, raspa(r, .10, 700, 4200, .26), .70); soma(x, encaixe(r, .85), .80); soma(x, trava(r, .35), .815)
        soma(x, raspa(r, .09, 1200, 6500, .34), 1.13); soma(x, trava(r, .5, 1700), 1.21); soma(x, encaixe(r, .8, 700), 1.31); soma(x, trava(r, .4, 3000), 1.318)
    elif tipo == 'pis':
        soma(x, trava(r, .5, 3000), .10); soma(x, raspa(r, .09, 1300, 6500, .2), .12)
        soma(x, raspa(r, .07, 1000, 6000, .24), .66); soma(x, encaixe(r, .6, 750), .73); soma(x, trava(r, .3, 3200), .738)
        soma(x, raspa(r, .06, 1800, 8000, .3), 1.12); soma(x, encaixe(r, .6, 1000), 1.19); soma(x, trava(r, .55, 2600), 1.194)
    elif tipo == 'sg':
        for t0 in (.12, .42, .72):
            soma(x, trava(r, .25, 1500), t0); soma(x, raspa(r, .08, 600, 3500, .24), t0 + .03); soma(x, encaixe(r, .42, 520), t0 + .115)
        soma(x, ferrolho(r, 'pump'), 1.05, .95)
    else:
        soma(x, trava(r, .4, 1900), .12); soma(x, raspa(r, .16, 900, 5200, .3), .18); soma(x, encaixe(r, .5, 700), .35)
        soma(x, raspa(r, .11, 700, 4200, .26), 1.02); soma(x, encaixe(r, .9, 380), 1.13); soma(x, trava(r, .4), 1.145)
        soma(x, raspa(r, .15, 900, 5600, .34), 1.72); soma(x, encaixe(r, .8, 560), 1.88); soma(x, trava(r, .6, 2100), 2.02)
    return sala(r, pontas(x, .004, .05), .28, .2, .2)


def ferrolho(r, tipo):
    """'pump' da escopeta (tchá-tchac) e 'bolt' do rifle de precisão."""
    if tipo == 'pump':
        x = np.zeros(int(.42 * SR))
        soma(x, raspa(r, .09, 500, 4200, .4), 0); soma(x, encaixe(r, .8, 480), .075); soma(x, trava(r, .3, 1800), .08)
        soma(x, raspa(r, .08, 600, 4800, .36), .17); soma(x, encaixe(r, 1., 400), .245); soma(x, trava(r, .45, 2200), .25)
        return x
    x = np.zeros(int(.85 * SR))
    soma(x, trava(r, .6, 1900), 0); soma(x, raspa(r, .11, 900, 6000, .34), .05); soma(x, encaixe(r, .6, 650), .15)
    soma(x, raspa(r, .11, 800, 5600, .34), .29); soma(x, encaixe(r, .75, 560), .39); soma(x, trava(r, .7, 2100), .47)
    for t0, g in ((.52, .10), (.63, .07), (.69, .045), (.73, .03)):  # cápsula quicando no chão
        soma(x, metal(r, .12, 3800, 11000, 5, .03, .15), t0, g)
    return x


# ---------------------------------------------------------------- explosões
def explosao(r, d, tp, niveis, quedas, bq, destroco, eco, forca, raio=0):
    x = 1.2 * choque(d, tp / 1000)
    c = ruido_faixas(r, d, niveis, quedas, .0015)
    # o fogo "borbulha": o ruído respira em vez de cair liso
    t = eixo(d)
    onda = filtra(r.standard_normal(len(t)), 'lowpass', 14, 1)
    c *= 1 + .55 * onda / np.std(onda) * np.minimum(1, t / .08) * .6
    x += c / np.max(np.abs(c))
    soma(x, baque(d, *bq[:2], .05, bq[2]), .001, bq[3])
    if raio:
        e = migalhas(r, .8, 260, 1800, 12000, lambda u: np.exp(-u * 4)) * 1.5
        soma(x, e, .002, raio)
        soma(x, sopro(r, .5, [(0, 9000), (1, 700)], [(0, 1), (.2, .5), (1, 0)], 3), 0, .3 * raio)
    x = aperta(equilibra(x, -9, 5, 3), forca)
    x = equilibra(x, -4, 5, 5)
    m = migalhas(r, d * .8, destroco[0], 500, 6500, lambda u: np.exp(-u * 3.2) * np.minimum(1, u * 12))
    x = soma(x, m, .12, destroco[1])
    x = com_eco(x, ambiente(r, eco[0] * 1.05, eco[0], .025, 9), eco[1])
    return pontas(aperta(filtra(x, 'highpass', 30), 1.4), .0001, .4 * d)


# ---------------------------------------------------------------- movimento e impactos
def passo(r):
    x = np.zeros(int(.2 * SR))
    for t0, g in ((0, 1.), (r.uniform(.05, .065), .45)):
        soma(x, baque(.1, r.uniform(120, 150), 70, .012, .02), t0, .8 * g)
        soma(x, ruido_faixas(r, .1, (-20, -8, -3, -5, -9, -14, -20, -30, -60), (.02, .02, .017, .012, .01, .008, .006, .004, .004), .002), t0, .32 * g)
        soma(x, migalhas(r, .09, 26, 1400, 6000, lambda u: np.exp(-u * 2.5)), t0 + .004, .13 * g)
    return pontas(equilibra(x, -7, 3, 6), .001, .04)


def faca(r):
    x = sopro(r, .26, [(0, 500), (.45, r.uniform(2300, 3000)), (1, 600)], [(0, 0), (.25, .25), (.45, 1), (.62, .4), (1, 0)], 1.8)
    x += sopro(r, .26, [(0, 3000), (.45, 8000), (1, 3500)], [(0, 0), (.36, .1), (.47, .35), (.6, .06), (1, 0)], 2.2)
    return pontas(x, .004, .03)


def acerto(r):
    x = metal(r, .1, 1500, 4200, 5, .012, .7)
    soma(x, baque(.08, 420, 230, .006, .014), 0, 1.1)
    return pontas(x, .0002, .03)


def cabeca(r):
    """Capacete: 'tinc' agudo e limpo com um estalo por baixo."""
    d = .5
    t = eixo(d)
    x = np.zeros(len(t))
    for f, g, q in ((2480, 1, .085), (2497, .5, .10), (3910, .75, .065), (5630, .5, .045), (7740, .3, .03), (10100, .16, .02)):
        f *= r.uniform(.985, 1.015)
        x += g * np.sin(2 * np.pi * f * t) * np.exp(-t / q)
    x = x * np.minimum(1, t / .0003) * .5
    soma(x, ruido_faixas(r, .1, (-60, -12, -2, 0, 0, -2, -5, -9, -14), [.012] * 9), 0, .4)
    soma(x, baque(.12, 330, 130, .01, .025), 0, .9)
    return pontas(sala(r, x, .3, .16, .05), .0002, .1)


# ---------------------------------------------------------------- avisos (com timbre de instrumento)
def nota(f, d, q, brilho=1.):
    """Nota de barra de metal/madeira (parecida com vibrafone)."""
    t = eixo(d)
    x = np.zeros(len(t))
    for m, g, k in ((1, 1, 1), (1.003, .4, .9), (2, .22, .6), (3.98, .34 * brilho, .28), (9.2, .13 * brilho, .1)):
        if f * m < 16000:
            x += g * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (q * k))
    return x * np.minimum(1, t / .0015)


def abate(r, k, primeiro=0):
    """Dó menor pentatônica: sobe a cada abate seguido; o primeiro da partida ganha um acorde."""
    esc = [523.25, 622.25, 698.46, 783.99, 932.33]
    b = esc[k - 1]
    x = np.zeros(int(1.1 * SR))
    soma(x, encaixe(r, .3, 900), 0)
    soma(x, baque(.25, 170, 62, .02, .06), 0, .8)
    if primeiro:
        for i, f in enumerate((392., 523.25, 622.25, 1046.5)):
            soma(x, nota(f, .9, .26), .055 * i, .55)
    else:
        soma(x, nota(b, .8, .16), .004, .6)
        soma(x, nota(b * 1.5, .9, .24), .075, .6)
        if k > 1:
            soma(x, nota(b * 2, .8, .22), .15, .42)
    return pontas(sala(r, x, .6, .24, .25), .0005, .3)


def sirene(r):
    """Sirene de alerta ao longe: buzinas desafinadas subindo e descendo, duas vezes."""
    d = 2.6
    t = eixo(d)
    f = np.interp(t, [0, .5, .95, 1.3, 1.75, 2.6], [215, 415, 415, 250, 415, 190])
    x = np.zeros(len(t))
    for m, g in ((1, 1), (1.006, .8), (.994, .8), (1.498, .45), (2.004, .3)):
        p = np.cumsum(f * m) / SR
        x += g * sum(np.sin(2 * np.pi * h * p) / h ** 1.15 for h in range(1, 13))
    x = aperta(filtra(filtra(x, 'lowpass', 2300), 'highpass', 180), 1.8) * np.interp(t, [0, .12, 1.0, 1.25, 1.45, 1.8, 2.6], [0, 1, 1, .55, 1, 1, 0])
    return pontas(sala(r, x, 1.5, .5, .6), .01, .5)


def bipe(r):
    """Alto-falante pequeno da bomba, com o som da caixa de plástico."""
    t = eixo(.12)
    x = np.sign(np.sin(2 * np.pi * 2090 * t)) * .5 + .5 * np.sin(2 * np.pi * 4180 * t)
    x = filtra(x, 'bandpass', (1500, 5200))
    x *= np.interp(t, [0, .002, .065, .085, .12], [0, 1, .85, 0, 0])
    soma(x, trava(r, .12, 2600), 0)
    return pontas(sala(r, x, .4, .3, .2), .0005, .1)


def plantou(r):
    x = np.zeros(int(1.25 * SR))
    soma(x, encaixe(r, .9, 330), .0)
    for i, f in enumerate((1240, 1480, 1240)):
        soma(x, trava(r, .4, 2000), .20 + .11 * i)
        soma(x, filtra(bipe_puro(f, .055), 'bandpass', (700, 5000)), .203 + .11 * i, .3)
    soma(x, raspa(r, .08, 900, 5000, .25), .56); soma(x, encaixe(r, .8, 520), .63)
    soma(x, filtra(bipe_puro(1760, .32), 'bandpass', (900, 6000)), .70, .42)
    return pontas(sala(r, x, .5, .3, .2), .0005, .15)


def bipe_puro(f, d):
    t = eixo(d)
    return aperta(np.sin(2 * np.pi * f * t), 2.5) * np.interp(t, [0, .003, d - .02, d], [0, 1, .85, 0])


def arremesso(r):
    x = np.zeros(int(.6 * SR))
    soma(x, metal(r, .2, 3200, 9500, 6, .035, .5), 0, .35)  # pino
    soma(x, trava(r, .3, 2200), .05)
    soma(x, sopro(r, .34, [(0, 380), (.4, 1500), (1, 420)], [(0, 0), (.38, 1), (1, 0)], 1.1), .10, .5)
    soma(x, pano(r, .35, .12), .08)
    return pontas(x, .001, .05)


def ricochete(r):
    x = metal(r, .5, 1500, 8200, 9, .06, .9)
    soma(x, encaixe(r, .7, 600), 0)
    t = eixo(.4)
    f = 3600 * np.exp(-t * 2.1)
    soma(x, np.sin(2 * np.pi * np.cumsum(f) / SR + 2 * np.sin(2 * np.pi * 31 * t)) * np.exp(-t / .09) * np.minimum(1, t / .01), .01, .35)
    return pontas(sala(r, x, .5, .25, .1), .0002, .15)


def clarao(r):
    a = list(ARMAS['snp'])
    a[2], a[4], a[6] = (-8, 0, 2, 3, 4, 5, 4, 1, -5), (190, 70, 50, 1.2), (1.1, .4)
    return tiro(r, 1.1, *a[1:])


def zumbido(r):
    d = 1.9
    t = eixo(d)
    x = sum(g * np.sin(2 * np.pi * f * t + p) for f, g, p in ((5230, 1, 0), (5243, .7, 1), (6610, .35, 2), (3920, .25, 3)))
    x *= np.interp(t, [0, .05, .5, d], [0, 1, .7, 0]) ** 1.5
    abafado = filtra(r.standard_normal(len(t)), 'lowpass', 240) * np.interp(t, [0, .06, d], [0, 1, 0]) ** 2
    return pontas(x * .3 + abafado * 2.2, .005, .3)


def fumaca(r):
    d = 1.9
    x = sopro(r, d, [(0, 5200), (.12, 3300), (1, 1500)], [(0, 0), (.02, .8), (.15, 1), (.5, .5), (1, 0)], .7) * .35
    x += filtra(r.standard_normal(len(x)), 'highpass', 5000) * np.interp(np.linspace(0, 1, len(x)), [0, .02, .3, 1], [0, .22, .1, 0])
    soma(x, encaixe(r, .8, 500), 0); soma(x, baque(.25, 190, 70, .02, .05), 0, 1.1)
    return pontas(sala(r, x, .5, .2, .1), .0005, .5)


def bau(r):
    x = np.zeros(int(1.2 * SR))
    soma(x, trava(r, .7, 1500), 0); soma(x, encaixe(r, .5, 700), .05)
    # dobradiça: atrito que prende e solta, cada vez mais rápido
    t0, p = .12, .017
    while t0 < .42:
        soma(x, metal(r, .05, 700, 2600, 5, .008, .3), t0, r.uniform(.10, .2))
        t0 += p * r.uniform(.8, 1.2); p *= .965
    soma(x, encaixe(r, .7, 260), .45); soma(x, baque(.2, 130, 65, .02, .05), .45, .7)
    for i, f in enumerate((783.99, 1046.5, 1318.5)):
        soma(x, nota(f, .6, .15), .47 + .06 * i, .16)
    return pontas(sala(r, x, .5, .25, .2), .0005, .2)


def cura(r):
    x = pano(r, .5, .35)
    x = np.r_[x, np.zeros(int(.55 * SR))]
    soma(x, sopro(r, .4, [(0, 700), (1, 2600)], [(0, 0), (.6, .25), (1, 0)], .8), .05, .25)
    for i, f in enumerate((440., 554.37, 659.26)):
        soma(x, nota(f, .7, .2, .4), .16 + .08 * i, .42)
    return pontas(sala(r, x, .7, .3, .2), .003, .3)


def scanner(r):
    d = 1.5
    t = eixo(d)
    ping = np.sin(2 * np.pi * np.cumsum(1180 + 160 * np.exp(-t / .03)) / SR) * np.exp(-t / .13) * np.minimum(1, t / .002)
    ping += .3 * np.sin(2 * np.pi * 2360 * t) * np.exp(-t / .06)
    x = np.zeros(len(t))
    soma(x, encaixe(r, .4, 600), 0)
    for t0, g in ((.05, 1), (.40, .38), (.75, .15)):
        soma(x, filtra(ping, 'lowpass', 6000 * g + 900), t0, g)
    return pontas(sala(r, x, 1.1, .4, .2), .0005, .4)


def morte(r):
    x = np.zeros(int(1.7 * SR))
    soma(x, baque(.5, 150, 42, .03, .12), 0, 1.3)
    soma(x, ruido_faixas(r, .5, (-6, 0, 0, -4, -9, -16, -24, -40, -60), (.09, .08, .06, .04, .03, .02, .02, .01, .01), .002), .0, .35)
    soma(x, encaixe(r, .4, 260), .16); soma(x, baque(.3, 110, 50, .02, .07), .17, .9)
    soma(x, sopro(r, 1.1, [(0, 1500), (1, 130)], [(0, 0), (.1, 1), (1, 0)], 1.1), .02, .08)
    for t0, g in ((.62, .9), (.80, .6), (1.22, .5), (1.40, .3)):  # coração
        soma(x, baque(.2, 80, 46, .02, .045), t0, g)
    return pontas(aperta(sala(r, x, .8, .25, .1), 1.6), .0005, .2)


def seco(r):
    x = np.zeros(int(.16 * SR))
    soma(x, trava(r, .9, 1900), 0); soma(x, trava(r, .35, 2800), .045); soma(x, baque(.05, 300, 180, .006, .01), 0, .5)
    return pontas(x, .0002, .03)


def inspeciona(r):
    x = pano(r, 1.15, .14)
    soma(x, trava(r, .3, 2300), .06); soma(x, raspa(r, .07, 1500, 7000, .1), .5)
    soma(x, encaixe(r, .3, 900), .69); soma(x, trava(r, .3, 3100), .74)
    return pontas(sala(r, x, .25, .15, .05), .004, .1)


# ---------------------------------------------------------------- lista: nome -> (volume no jogo, variações, receita)
def lista():
    s = {k: (.62, {'smg': 5, 'm4': 5, 'ak': 5, 'lmg': 5, 'pis': 4}.get(k, 3), lambda r, a=a: tiro(r, *a)) for k, a in ARMAS.items()}
    for k, v in (('hp', .70), ('sg', .76), ('snp', .78), ('brt', .88), ('smg', .54)):
        s[k] = (v, *s[k][1:])
    for k in ('rif', 'pis', 'sg', 'snp'):
        s['rec_' + k] = (.30, 1, lambda r, k=k: recarga(r, k))
    s['pump'] = (.34, 2, lambda r: sala(r, ferrolho(r, 'pump'), .3, .2, .15))
    s['bolt'] = (.32, 2, lambda r: sala(r, ferrolho(r, 'bolt'), .3, .2, .15))
    s['gren'] = (.85, 2, lambda r: explosao(r, 2.4, 5, (0, 3, 3, 2, 0, -3, -7, -13, -22), (.34, .3, .22, .16, .11, .08, .05, .035, .02), (120, 38, .22, 1.3), (110, .22), (1.7, .5), 4.5))
    s['bomb'] = (1., 1, lambda r: explosao(r, 5., 11, (5, 5, 4, 2, -1, -5, -10, -17, -26), (.95, .8, .6, .42, .28, .18, .11, .07, .04), (95, 26, .6, 1.8), (300, .2), (3.2, .6), 6.))
    s['strike'] = (.72, 2, lambda r: explosao(r, 2.8, 6, (2, 3, 3, 1, 0, -1, -4, -9, -16), (.45, .38, .28, .19, .13, .1, .07, .05, .03), (140, 34, .32, 1.4), (120, .18), (2.1, .55), 4.6, .3))
    s |= {
        'morte': (.6, 1, morte), 'passo': (.15, 7, passo), 'faca': (.26, 3, faca), 'acerto': (.34, 3, acerto), 'cabeca': (.42, 2, cabeca),
        **{f'abate{k}': (.36, 1, lambda r, k=k: abate(r, k)) for k in range(1, 6)}, 'primeiro': (.40, 1, lambda r: abate(r, 2, 1)),
        'sirene': (.36, 1, sirene), 'bipe': (.22, 1, bipe), 'plantou': (.40, 1, plantou), 'arremesso': (.28, 2, arremesso), 'ricochete': (.32, 2, ricochete),
        'clarao': (.75, 1, clarao), 'zumbido': (.24, 1, zumbido), 'fumaca': (.40, 1, fumaca), 'bau': (.38, 1, bau), 'cura': (.32, 1, cura),
        'scanner': (.32, 1, scanner), 'seco': (.26, 2, seco), 'inspeciona': (.20, 1, inspeciona),
    }
    return s


def cria():
    """Devolve {nome: (volume, [variações estéreo])}, sempre igual (sorteio com semente fixa)."""
    out = {}
    for i, (nome, (vol, n, f)) in enumerate(lista().items()):
        vs = []
        for j in range(n):
            x = np.atleast_2d(f(np.random.default_rng(1000 * i + j)))
            x = np.broadcast_to(x, (2, x.shape[1]))
            vs.append(x / np.max(np.abs(x)) * .89)
        out[nome] = (vol, vs)
    return out


def main():
    folga = np.zeros((2, int(.06 * SR)))
    sinal = np.zeros((2, int(.2 * SR)))
    sinal[:, int(SINAL * SR):int(SINAL * SR) + 40] = .9
    partes, mapa, pos = [sinal], {}, sinal.shape[1]
    for nome, (vol, vs) in cria().items():
        mapa[nome] = [vol]
        for x in vs:
            mapa[nome].append([round(pos / SR, 4), round(x.shape[1] / SR, 3)])
            partes += [x, folga]
            pos += x.shape[1] + folga.shape[1]
    tudo = np.concatenate(partes, axis=1).T.astype('<f4')
    SAIDA.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1',
                    '-c:a', 'libmp3lame', '-q:a', '3', str(SAIDA / 'sons.mp3')], input=tudo.tobytes(), check=True)
    (SAIDA / 'sons.json').write_text('{' + ',\n'.join(f'"{k}":{json.dumps(v, separators=(",", ":"))}' for k, v in mapa.items()) + '}\n')
    print(f'{len(mapa)} sons, {sum(len(v) - 1 for v in mapa.values())} variações, {pos / SR:.0f} s, {(SAIDA / "sons.mp3").stat().st_size / 1e6:.2f} MB')


if __name__ == '__main__':
    sys.exit(main())
