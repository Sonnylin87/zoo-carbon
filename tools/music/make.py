"""木柵減碳巡邏隊配樂：自己作曲、全部用程式合成（撥弦、木琴的物理模型），沒有用任何現成錄音。
用法：python tools/music/make.py <ffmpeg.exe> <wav 輸出資料夾> theme|peak|win   → audio/<名稱>.mp3
theme＝主題（循環）、peak＝尖峰挑戰疊上去的節奏層（循環）、win＝破關版。
循環檔前後各多錄 PAD 秒重疊，播放時 loopStart=PAD、loopEnd=PAD+長度，mp3 的前後空白就不會造成斷點。"""
import os
import subprocess
import sys
from functools import lru_cache

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

SR = 44100
PAD = .5
BPM = 108
rng = np.random.default_rng(7)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def filt(x, lo=None, hi=None, o=2):
    if lo:
        x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    if hi:
        x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
    return x


def fade(x, r=.02):
    n = int(r * SR)
    x = x.copy()
    x[-n:] *= np.linspace(1, 0, n)
    return x


def ts(d):
    return np.arange(int(d * SR)) / SR


# ---------- 樂器 ----------
@lru_cache(None)
def pluck(m, dur, bright, sustain, seed=0):
    """Karplus-Strong 撥弦：三點低通＋小數延遲保證音準"""
    f = hz(m)
    n = int(dur * SR)
    s = .25 * (1 - bright)
    D = SR / f - 1
    N = int(D)
    fr = D - N
    g = 10 ** (-3 / (f * sustain))
    L = int(SR / f)
    e = np.random.default_rng(m * 9 + seed).uniform(-1, 1, L)
    k = .55 * (1 - bright)
    e = lfilter([1 - k], [1, -k], e)
    e -= e.mean()
    e = e - np.roll(e, max(1, int(L * .18))) * .8
    ex = np.zeros(n)
    ex[:L] = e
    tap = np.convolve([s, 1 - 2 * s, s], [1 - fr, fr])
    a = np.zeros(N + 4)
    a[0] = 1
    a[N:N + 4] = -g * tap
    y = lfilter([1], a, ex)
    return fade(y / np.abs(y).max())


@lru_cache(None)
def uke(m, v):
    y = pluck(m, 1.6, .55 + .2 * v, .9, v)
    return filt(y + .5 * filt(y, 260, 700), 150, 6500)


@lru_cache(None)
def bass(m):
    y = pluck(m, 1.4, .12, 1.7)
    t = np.arange(len(y)) / SR
    return fade(filt(y * .7 + .8 * np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 2.6) * np.minimum(1, t / .006), 35, 1400))


def modal(m, modes, dur, click):
    t = ts(dur)
    f = hz(m)
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in modes if f * r < 16000)
    k = filt(np.random.default_rng(m).normal(size=len(t)) * np.exp(-t * 260), 500, 3500) * click
    return fade(y * np.minimum(1, t / .0015) + k)


@lru_cache(None)
def marimba(m):
    f = hz(m)
    return modal(m, [(1, 1, 3.2 + f / 260), (3.93, .30, 16 + f / 90), (9.4, .05, 45)], 1.5, .25)


@lru_cache(None)
def kalimba(m):
    return modal(m, [(1, 1, 2.2 + hz(m) / 500), (2, .12, 5), (5.4, .10, 22), (8.9, .03, 40)], 2.0, .12)


@lru_cache(None)
def glock(m):
    return modal(m, [(1, 1, 3.4), (2.76, .25, 8), (5.4, .08, 16)], 1.8, .05)


def flute(m, dur):
    """長笛：氣音＋漸入的抖音"""
    t = ts(dur + .14)
    vib = np.clip((t - .22) / .35, 0, 1) * .0045 * np.sin(2 * np.pi * 5.1 * t)
    ph = 2 * np.pi * np.cumsum(hz(m) * (1 + vib - .010 * np.exp(-t * 38))) / SR
    y = np.sin(ph) + .28 * np.sin(2 * ph + .4) + .10 * np.sin(3 * ph) + .03 * np.sin(4 * ph)
    br = filt(rng.normal(size=len(t)), hz(m) * .8, min(hz(m) * 3, 7000)) * (.05 + .12 * np.exp(-t * 22))
    env = np.minimum(1, t / .055) * np.clip((dur + .12 - t) / .13, 0, 1) ** 1.3 * (1 + 7 * vib)
    return (y + br) * env


def strings(ms, dur):
    t = ts(dur + .5)
    out = np.zeros((2, len(t)))
    for m in ms:
        for c in (0, 1):
            for det in (-.04, .035):
                f = hz(m + det * (1 if c else -1))
                p = rng.uniform(0, 6.28)
                out[c] += sum(np.sin(2 * np.pi * f * k * t + p * k) / k ** 1.9 for k in range(1, 6))
    return out * np.minimum(1, t / .35) * np.clip((dur + .5 - t) / .5, 0, 1)


@lru_cache(None)
def shaker(k):
    t = ts(.11)
    return fade(filt(np.random.default_rng(k).normal(size=len(t)), 3800, 9500) * np.minimum(1, t / .012) * np.exp(-t * 42))


@lru_cache(None)
def kick():
    t = ts(.32)
    return fade(np.sin(2 * np.pi * (52 * t + 1.7 * (1 - np.exp(-t * 34)))) * np.exp(-t * 11) * np.minimum(1, t / .003))


@lru_cache(None)
def rim(m=0):
    t = ts(.12)
    return fade((np.sin(2 * np.pi * (820 + m) * t) + .5 * np.sin(2 * np.pi * (1480 + m) * t)) * np.exp(-t * 62) * np.minimum(1, t / .001))


@lru_cache(None)
def tom(f):
    t = ts(.4)
    return fade(np.sin(2 * np.pi * (f * t + .9 * (1 - np.exp(-t * 30)))) * np.exp(-t * 9) * np.minimum(1, t / .002))


@lru_cache(None)
def clap(k):
    t = ts(.2)
    e = sum(np.where(t > d, np.exp(-np.maximum(t - d, 0) * r), 0) for d, r in ((0, 160), (.011, 160), (.023, 32)))
    return fade(filt(np.random.default_rng(k).normal(size=len(t)), 800, 4200) * e * .5)


# ---------- 樂譜 ----------
# 和弦：烏克麗麗真實指法的四條弦（G C E A）、低音、墊底和聲
CHORD = {
    'C': ((67, 60, 64, 72), 36, (60, 64, 67)), 'Cmaj7': ((67, 60, 64, 71), 36, (59, 64, 67)),
    'C7': ((67, 60, 64, 70), 36, (58, 64, 67)), 'Am': ((69, 60, 64, 69), 45, (60, 64, 69)),
    'Dm7': ((69, 62, 65, 72), 38, (60, 65, 69)), 'G7': ((67, 62, 65, 71), 43, (59, 65, 67)),
    'G': ((67, 62, 67, 71), 43, (59, 62, 67)), 'Em7': ((67, 62, 64, 71), 40, (59, 62, 67)),
    'A7': ((67, 61, 64, 69), 45, (61, 64, 67)), 'F': ((69, 60, 65, 69), 41, (60, 65, 69)),
    'Fm': ((68, 60, 65, 72), 41, (60, 65, 68)),
}
# 每小節（和弦, '音高:拍數 …'），0＝休止
A = [('Cmaj7', '76:1 79:.5 81:1 79:1.5'), ('Am', '76:1 72:.5 74:1 76:1.5'), ('Dm7', '77:1 76:.5 74:1 69:1.5'), ('G7', '71:1 74:.5 79:2.5'),
     ('Em7', '79:1 76:.5 79:1 83:1.5'), ('A7', '81:1 79:.5 76:1 73:1.5'), ('Dm7', '74:1 77:.5 81:1 79:.5 77:1'), ('G7', '76:.5 74:1 71:.5 74:2')]
A2 = A[:6] + [('Dm7 G7', '74:.5 77:.5 81:.5 79:1 77:.5 74:1'), ('C', '72:3 0:1')]
B = [('F', '81:1.5 84:1.5 81:1'), ('G', '83:1.5 79:2.5'), ('Em7', '79:1.5 83:1.5 79:1'), ('Am', '81:1 76:3'),
     ('Dm7', '77:1.5 81:1.5 77:1'), ('G7', '79:1 77:1 74:2'), ('C', '76:1.5 79:1 84:1.5'), ('C7', '82:2 79:2')]
C = [('F', '81:2 79:1 77:1'), ('Fm', '80:2 77:2'), ('Em7', '79:2 76:1 74:1'), ('A7', '76:1 73:3'),
     ('Dm7', '74:1 77:1 81:1 84:1'), ('G7', '83:1.5 81:.5 79:2'), ('C', '79:1 76:1 79:1 81:1'), ('G7', '79:3 0:1')]
SECT = {'A': A, 'A2': A2, 'B': B, 'C': C, 'A3': A2}


def parse(s):
    b = 0
    for w in s.split():
        m, d = w.split(':')
        yield b, float(d), int(m)
        b += float(d)


class Mix:
    def __init__(self, sec):
        self.n = int(round(sec * SR))
        self.dry = np.zeros((2, self.n + 6 * SR))
        self.wet = np.zeros_like(self.dry)

    def add(self, y, t, v, pan=0., rev=.2):
        i = int(max(0, t) * SR)
        a = (pan + 1) * np.pi / 4
        z = np.atleast_2d(y) * np.array([[np.cos(a)], [np.sin(a)]]) * 1.414 * v
        z = z[:, :self.dry.shape[1] - i]
        self.dry[:, i:i + z.shape[1]] += z
        self.wet[:, i:i + z.shape[1]] += z * rev

    def out(self, loop, target):
        t = ts(1.7)
        r = np.random.default_rng(3)
        ir = np.stack([filt(r.normal(size=len(t)), 260, 5200) * np.exp(-t * 4.2) * np.minimum(1, t / .012) for _ in 'LR'])
        ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
        x = np.stack([d + fftconvolve(w, i)[:len(d)] for d, w, i in zip(self.dry, self.wet, ir)])
        if loop:  # 尾音接回開頭
            y = x[:, :self.n].copy()
            tail = x[:, self.n:]
            k = min(tail.shape[1], self.n)
            y[:, :k] += tail[:, :k]
        else:
            y = x
        y = np.stack([filt(np.concatenate([c, c]) if loop else c, 32, 13000, 1)[-y.shape[1]:] for c in y])
        k = np.stack([filt(c, 90) for c in y])
        y *= 10 ** (target / 20) / np.sqrt((k ** 2).mean())
        y = np.tanh(y * 1.05) / 1.05
        return y * min(1, .89 / np.abs(y).max())


def band(form, bpm, loop=True, tail=0, target=-19, party=False):
    bt = 60 / bpm
    bars = sum(len(SECT[f]) for f in form)
    M = Mix(bars * 4 * bt + tail)

    def T(b):  # 反拍稍微晚一點點，比較有彈性
        return b * bt + (.045 * bt if b % 1 == .5 else 0)

    def h(s=.006):
        return rng.normal() * s
    bar = 0
    for si, f in enumerate(form):
        for j, (chs, mel) in enumerate(SECT[f]):
            b0 = bar * 4
            cd = [CHORD[c] for c in chs.split()]
            quiet = f == 'C' and j < 4
            last = not loop and bar == bars - 1
            end = j == len(SECT[f]) - 1
            harm = cd[0][2]
            # 烏克麗麗刷弦：下 · 下上 · 上下上
            if last:
                pat = [(0, 1, 0)]
            elif quiet:
                pat = [(0, .8, 0), (2, .6, 0)]
            else:
                pat = [(0, 1, 0), (1, .62, 0), (1.5, .5, 1), (2.5, .6, 1), (3, .8, 0), (3.5, .45, 1)]
            for b, v, up in pat:
                st = cd[min(len(cd) - 1, int(b * len(cd) // 4))][0]
                t = T(b0 + b) + h()
                for q, k in enumerate(range(3, -1, -1) if up else range(4)):
                    M.add(uke(st[k], int(v > .7)), t + q * (.022 if last else .011), .25 * v * (.8 if up else 1), -.35, .16)
            # 低音：根音、五音，換和弦前走音
            r0, r1 = cd[0][1], cd[-1][1]
            nsec, nj = (form[(si + 1) % len(form)], 0) if end else (f, j + 1)
            nx = CHORD[SECT[nsec][nj][0].split()[0]][1]
            fifth = r0 + (7 if r0 + 7 <= 47 else -5)
            line = [(0, r0, 1)]
            if not quiet and not last:
                line += [(1.5, r0, .6), (2, r1 if len(cd) > 1 else fifth, .85)]
                if j % 2:
                    line.append((3.5, nx - 1, .5))
            for b, m, v in line:
                M.add(bass(m), T(b0 + b) + h(.004), .20 * v, 0, .04)
            # 旋律：依段落換樂器
            for b, d, m in parse(mel):
                if not m:
                    continue
                t = T(b0 + b) + h(.005)
                acc = 1 if b % 1 == 0 else .86
                if f[0] == 'A':
                    M.add(marimba(m), t, .30 * acc, .22, .24)
                    M.add(marimba(m - 12), t + .004, .12 * acc, .1, .2)
                if f in ('B', 'A3') or party:
                    M.add(flute(m, d * bt * .94), t, (.115 if f == 'B' else .06) * acc, .12, .4)
                if f == 'C':
                    M.add(kalimba(m), t, .27 * acc, .15, .4)
                if f == 'B' and d >= 1.5:
                    M.add(glock(m + 12), t, .035, .45, .5)
            # 裝飾：高音回應、卡林巴琶音、副歌木琴伴奏、弦樂墊底
            if f in ('A2', 'A3') and j % 2 and not last:
                for i, m in enumerate(cd[-1][2]):
                    M.add(glock(m + 12), T(b0 + 2.5 + i * .5) + h(), .05, .5, .5)
            if f == 'C':
                arp = harm + (harm[0] + 12,)
                for i, k in enumerate((0, 1, 2, 3, 2, 1, 2, 1)):
                    M.add(kalimba(arp[k]), T(b0 + i * .5) + h(), .085, -.45 + i * .12, .4)
            if f == 'B':
                for i, b in enumerate((.5, 1, 2, 2.5, 3.5)):
                    M.add(marimba(harm[i % 3]), T(b0 + b) + h(), .10, -.15, .25)
            if f in 'BC' or party:
                n = len(cd)
                for i, c in enumerate(cd):
                    M.add(strings(c[2], (1.8 if last else 4 / n) * bt), (b0 + i * 4 / n) * bt, .02 if f == 'C' else .016, 0, .35)
            # 打擊
            if last:
                M.add(kick(), T(b0), .22)
                for i, m in enumerate((84, 88, 91)):
                    M.add(glock(m), T(b0) + .05 + i * .08, .065, .3 + i * .1, .6)
            elif not quiet:
                for i in range(8):
                    M.add(shaker(i % 5), T(b0 + i * .5) + h(.004), (.15 if i % 2 else .10) * rng.uniform(.85, 1.1), .4, .08)
                for b, v in ((0, 1), (2.5, .55)):
                    M.add(kick(), T(b0 + b), .19 * v, 0, .03)
                for b in (1, 3):
                    M.add(rim(), T(b0 + b), .10, -.2, .3)
                    if party:
                        M.add(clap(b), T(b0 + b), .11, .1, .3)
                if f == 'B' or party:
                    for b in (.25, 1.25, 2.25, 3.25):
                        M.add(shaker(7), T(b0 + b), .035, .3, .05)
                if end:
                    M.add(tom(190), T(b0 + 3), .13, -.3, .2)
                    M.add(tom(150), T(b0 + 3.5), .13, .1, .2)
            bar += 1
    return M.out(loop, target), bars * 4 * bt


def peak(bpm):
    """尖峰挑戰：疊在主題上的急促節奏，4 小節循環，沒有和弦所以疊在哪裡都不會打架"""
    bt = 60 / bpm
    M = Mix(16 * bt)
    for b in range(16):
        for i in range(4):
            M.add(shaker(i), (b + i / 4) * bt, .24 if i == 2 else .14, .35, .05)
        M.add(kick(), b * bt, .16)
        M.add(rim(200), (b + .5) * bt, .05, -.4, .2)
        if b % 2:
            M.add(clap(b), b * bt, .10, 0, .25)
    for k in range(4):
        for b, f in ((.75, 180), (1.5, 180), (2.75, 145), (3.25, 180), (3.5, 145), (3.75, 118)):
            M.add(tom(f), (k * 4 + b) * bt, .15, (f - 150) / 90, .15)
    return M.out(True, -23), 16 * bt


if __name__ == '__main__':
    ff, wavdir, name = sys.argv[1:4]
    loop = name != 'win'
    if name == 'theme':
        y, L = band(['A', 'A2', 'B', 'C', 'A3'], BPM)
    elif name == 'peak':
        y, L = peak(BPM)
    else:
        y, L = band(['A2'], 126, False, 2.5, -17, True)
    if loop:
        p = int(PAD * SR)
        y = np.concatenate([y[:, -p:], y, y[:, :p]], 1)
    else:
        y = y[:, :int((L + 2.2) * SR)]
        k = int(1.2 * SR)
        y[:, -k:] *= np.linspace(1, 0, k)
    w = os.path.join(wavdir, name + '.wav')
    wavfile.write(w, SR, (y.T * 32767).astype(np.int16))
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio')
    os.makedirs(out, exist_ok=True)
    subprocess.run([ff, '-y', '-loglevel', 'error', '-i', w, '-map_metadata', '-1', '-b:a', '96k' if name == 'peak' else '128k', os.path.join(out, name + '.mp3')], check=True)
    print(name, '長度', round(L, 5), '秒　最大值', round(float(np.abs(y).max()), 3))
