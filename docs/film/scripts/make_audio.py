#!/usr/bin/env python3
"""
Procedural music and SFX synthesizer for Tasksmith Demo Film & Vertical Cut-Down.
Stdlib only (wave, struct, math, random, array, os).
Outputs 48 kHz 16-bit stereo WAVs to public/audio/.
"""

import array
import math
import os
import random
import wave

SR = 48000
TWO_PI = 2.0 * math.pi
LUT_SIZE = 4096
LUT_MASK = LUT_SIZE - 1
SIN_LUT = [math.sin(TWO_PI * i / LUT_SIZE) for i in range(LUT_SIZE)]
TRI_LUT = [
    1.0 - 4.0 * abs(((i / LUT_SIZE) + 0.25) % 1.0 - 0.5) for i in range(LUT_SIZE)
]


def clamp16(x: float) -> int:
    # Soft tanh saturation near +/-0.95 to guarantee zero digital clipping
    if x > 0.75 or x < -0.75:
        x = 0.92 * math.tanh(x / 0.92)
    v = int(x * 32767.0)
    if v > 32767:
        return 32767
    if v < -32768:
        return -32768
    return v


def write_stereo_wav(path: str, left: list[float], right: list[float]) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pcm = array.array("h")
    extend = pcm.extend
    # Convert in chunks for speed and low memory overhead
    n = len(left)
    chunk = 48000
    for start in range(0, n, chunk):
        end = min(n, start + chunk)
        buf = []
        for i in range(start, end):
            buf.append(clamp16(left[i]))
            buf.append(clamp16(right[i]))
        extend(buf)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def biquad_bandpass_coeffs(fc: float, q: float) -> tuple[float, float, float, float, float]:
    w0 = TWO_PI * min(fc, SR * 0.45) / SR
    alpha = math.sin(w0) / (2.0 * max(q, 0.1))
    cosw = math.cos(w0)
    b0 = alpha
    b1 = 0.0
    b2 = -alpha
    a0 = 1.0 + alpha
    a1 = -2.0 * cosw
    a2 = 1.0 - alpha
    return b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0


def make_sfx_tick() -> tuple[list[float], list[float]]:
    """12-20 ms filtered white-noise transient (3.5 kHz resonant bandpass)."""
    rng = random.Random(101)
    dur = 0.024
    n = int(SR * dur)
    b0, b1, b2, a1, a2 = biquad_bandpass_coeffs(3500.0, 4.2)
    x1 = x2 = y1 = y2 = 0.0
    out_l = [0.0] * n
    out_r = [0.0] * n
    for i in range(n):
        t = i / SR
        env = math.exp(-t / 0.0045) * (1.0 if i > 4 else i / 4.0)
        xn = (rng.random() * 2.0 - 1.0) * env
        yn = b0 * xn + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1 = x1, xn
        y2, y1 = y1, yn
        s = yn * 1.4
        out_l[i] = s
        out_r[i] = s
    return out_l, out_r


def make_sfx_whoosh() -> tuple[list[float], list[float]]:
    """260 ms pink-noise bandpass sweep (200 Hz -> 2200 Hz -> 400 Hz)."""
    rng = random.Random(202)
    dur = 0.28
    n = int(SR * dur)
    # Paul Kellet pink-noise approximation
    b0p = b1p = b2p = b3p = 0.0
    x1 = x2 = y1 = y2 = 0.0
    out_l = [0.0] * n
    out_r = [0.0] * n
    for i in range(n):
        u = i / max(1, n - 1)
        white = rng.random() * 2.0 - 1.0
        b0p = 0.99765 * b0p + white * 0.0990460
        b1p = 0.96300 * b1p + white * 0.2965164
        b2p = 0.57000 * b2p + white * 1.0526913
        pink = (b0p + b1p + b2p + white * 0.1848) * 0.22
        if u < 0.45:
            fc = 200.0 + (2200.0 - 200.0) * (u / 0.45)
        else:
            fc = 2200.0 - (2200.0 - 400.0) * ((u - 0.45) / 0.55)
        c0, c1, c2, d1, d2 = biquad_bandpass_coeffs(fc, 1.8)
        yn = c0 * pink + c1 * x1 + c2 * x2 - d1 * y1 - d2 * y2
        x2, x1 = x1, pink
        y2, y1 = y1, yn
        env = math.sin(math.pi * u) ** 0.85
        pan = -0.25 + 0.5 * u
        val = yn * env * 1.35
        out_l[i] = val * (1.0 - pan * 0.5)
        out_r[i] = val * (1.0 + pan * 0.5)
    return out_l, out_r


def make_sfx_stamp_pass() -> tuple[list[float], list[float]]:
    """Layered D4 + A4 metallic bell FM ping (220 ms tail)."""
    dur = 0.34
    n = int(SR * dur)
    f_d4 = 293.66
    f_a4 = 440.00
    f_d5 = 587.33
    out_l = [0.0] * n
    out_r = [0.0] * n
    for i in range(n):
        t = i / SR
        atk = min(1.0, t / 0.003)
        env1 = math.exp(-t / 0.095)
        env2 = math.exp(-t / 0.13)
        mod_env = math.exp(-t / 0.035)
        mod1 = 2.4 * mod_env * math.sin(TWO_PI * (f_d4 * 2.756) * t)
        mod2 = 1.8 * mod_env * math.sin(TWO_PI * (f_a4 * 2.41) * t)
        v1 = math.sin(TWO_PI * f_d4 * t + mod1) * env1
        v2 = math.sin(TWO_PI * f_a4 * t + mod2) * env2 * 0.8
        v3 = math.sin(TWO_PI * f_d5 * t) * math.exp(-t / 0.07) * 0.35
        sig = atk * (v1 + v2 + v3) * 0.32
        out_l[i] = sig * 1.02
        out_r[i] = sig * 0.98
    return out_l, out_r


def make_sfx_alarm_reject() -> tuple[list[float], list[float]]:
    """Low dissonant tritone thud (D2 + Ab2, 180 ms punch)."""
    dur = 0.24
    n = int(SR * dur)
    f_d2 = 73.42
    f_ab2 = 103.83
    out_l = [0.0] * n
    out_r = [0.0] * n
    for i in range(n):
        t = i / SR
        atk = min(1.0, t / 0.002)
        pitch_drop = 1.0 + 0.55 * math.exp(-t / 0.022)
        env = math.exp(-t / 0.075)
        v_d = math.sin(TWO_PI * f_d2 * pitch_drop * t)
        v_ab = math.sin(TWO_PI * f_ab2 * pitch_drop * t)
        grit = math.tanh(2.1 * (v_d + 0.85 * v_ab))
        click = math.sin(TWO_PI * 190.0 * t) * math.exp(-t / 0.012) * 0.35
        sig = atk * (grit * env * 0.42 + click * 0.2)
        out_l[i] = sig
        out_r[i] = sig
    return out_l, out_r


def make_sfx_diff_insert() -> tuple[list[float], list[float]]:
    """Crisp ascending two-tone click (A4 -> D5, 90 ms)."""
    dur = 0.14
    n = int(SR * dur)
    split = int(SR * 0.045)
    out_l = [0.0] * n
    out_r = [0.0] * n
    for i in range(n):
        t = i / SR
        if i < split:
            lt = t
            env = min(1.0, lt / 0.002) * math.exp(-lt / 0.025)
            sig = (math.sin(TWO_PI * 440.0 * lt) + 0.3 * math.sin(TWO_PI * 880.0 * lt)) * env
        else:
            lt = (i - split) / SR
            env = min(1.0, lt / 0.002) * math.exp(-lt / 0.045)
            sig = (math.sin(TWO_PI * 587.33 * lt) + 0.3 * math.sin(TWO_PI * 1174.66 * lt)) * env
        out_l[i] = sig * 0.36
        out_r[i] = sig * 0.36
    return out_l, out_r


def make_sfx_radar_ping() -> tuple[list[float], list[float]]:
    """High-tension radar ping for the 1:13.5 silence gap."""
    dur = 0.55
    n = int(SR * dur)
    out_l = [0.0] * n
    out_r = [0.0] * n
    for i in range(n):
        t = i / SR
        atk = min(1.0, t / 0.003)
        env = math.exp(-t / 0.16)
        v = math.sin(TWO_PI * 880.0 * t) + 0.35 * math.sin(TWO_PI * 1760.0 * t)
        sig = atk * env * v * 0.26
        out_l[i] = sig
        out_r[i] = sig
    return out_l, out_r


def synthesize_music(duration_s: float, is_short: bool = False) -> tuple[list[float], list[float]]:
    """
    Synthesizes the 112 BPM D-Dorian score in pure stdlib Python.
    Layers:
      1. Sub Pulse (D1 36.71 Hz sine + D2 73.42 Hz triangle, LP 140 Hz, quarter-note pump)
      2. Clockwork Pluck (D3-A3-C4-E4-F4-A3 16th-note ostinato, progressive bandpass)
      3. Dark Pad Bed (Dm9 -> Dadd9 Picardy lift at 2:16 / end)
    """
    n = int(SR * duration_s)
    beat_s = 60.0 / 112.0  # 0.5357142857s
    step16_s = beat_s * 0.25  # 0.13392857s

    arp_freqs = [146.83, 220.00, 261.63, 329.63, 349.23, 220.00]  # D3, A3, C4, E4, F4, A3
    dm9_freqs = [73.42, 110.00, 130.81, 164.81, 174.61]  # D2, A2, C3, E3, F3
    dadd9_freqs = [73.42, 110.00, 164.81, 185.00]  # D2, A2, E3, F#3 (Picardy lift)

    # Phase accumulators in LUT units [0, LUT_SIZE)
    sub1_inc = 36.71 * LUT_SIZE / SR
    sub2_inc = 73.42 * LUT_SIZE / SR
    sub1_ph = 0.0
    sub2_ph = 0.0

    pluck_ph = 0.0

    # 2 detuned voices per pad note (+/- 6 cents => ratio 2^(+-6/1200) = 1.00347 / 0.99654)
    det_up = 1.0034717
    det_dn = 0.9965403
    pad_dm9_incs = []
    for f in dm9_freqs:
        pad_dm9_incs.append((f * det_dn * LUT_SIZE / SR, f * det_up * LUT_SIZE / SR))
    pad_dm9_phs = [[0.0, 0.0] for _ in dm9_freqs]

    pad_dadd9_incs = []
    for f in dadd9_freqs:
        pad_dadd9_incs.append((f * det_dn * LUT_SIZE / SR, f * det_up * LUT_SIZE / SR))
    pad_dadd9_phs = [[0.0, 0.0] for _ in dadd9_freqs]

    # Simple 1-pole lowpass state for sub (140 Hz) and pad (480 Hz)
    sub_lp_alpha = 1.0 - math.exp(-TWO_PI * 140.0 / SR)
    sub_lp_y = 0.0

    pad_lp_alpha = 1.0 - math.exp(-TWO_PI * 480.0 / SR)
    pad_lp_l = 0.0
    pad_lp_r = 0.0

    # 1-pole highpass + lowpass for clockwork pluck
    pluck_hp_y = 0.0
    pluck_hp_prev_x = 0.0
    pluck_lp_y = 0.0
    pluck_hp_alpha = math.exp(-TWO_PI * 520.0 / SR)

    out_l = [0.0] * n
    out_r = [0.0] * n

    sin_lut = SIN_LUT
    tri_lut = TRI_LUT
    lut_mask = LUT_MASK
    lut_size = LUT_SIZE

    lfo_inc = 0.12 * LUT_SIZE / SR
    lfo_ph = 0.0

    # Precompute per-16th-note step constants
    samples_per_16th = int(round(step16_s * SR))
    samples_per_beat = int(round(beat_s * SR))

    for i in range(n):
        t = i / SR

        # --- Determine musical arrangement envelopes ---
        if is_short:
            # 15s cutdown: immediate sub + pluck, Picardy Dadd9 at 12.5s, fade out 14.0-14.95s
            sub_gain = 0.34
            pluck_gain = 0.20 if t < 12.5 else max(0.0, 0.20 * (1.0 - (t - 12.5) / 1.5))
            pluck_fc = 1900.0
            pad_dm9_gain = 0.14 if t < 12.3 else max(0.0, 0.14 * (1.0 - (t - 12.3) / 0.5))
            pad_dadd9_gain = 0.0 if t < 12.3 else min(0.22, (t - 12.3) / 0.4 * 0.22)
            master_fade = 1.0 if t < 13.8 else max(0.0, 1.0 - (t - 13.8) / 1.15)
            if t >= 12.5:
                sub_gain *= max(0.0, 1.0 - (t - 12.5) / 2.2)
            octave_punch = 1.0
        else:
            # 150s full score
            # Sub Pulse: Bar 1 (-18dBFS ~0.16) -> swells Act 2 (42-73s -> 0.34)
            # Silent 73.0 - 75.5s, gentle return 96.0s, octave punch at 106.0s (1:46)
            if 73.0 <= t < 75.5:
                sub_gain = 0.0
            elif t < 42.0:
                sub_gain = 0.17 + 0.08 * (t / 42.0)
            elif t < 73.0:
                sub_gain = 0.25 + 0.10 * ((t - 42.0) / 31.0)
            elif t < 96.0:
                sub_gain = 0.14
            elif t < 106.0:
                sub_gain = 0.22
            elif t < 142.0:
                sub_gain = 0.34
            else:
                sub_gain = 0.34 * max(0.0, 1.0 - (t - 142.0) / 6.5)

            octave_punch = 1.45 if 106.0 <= t < 142.0 else 1.0

            # Clockwork Pluck: starts muted at 12.0s, opens progressively, pauses 73-75.5s, bright at 96s
            if t < 12.0 or (73.0 <= t < 75.5) or t >= 142.0:
                pluck_gain = 0.0
                pluck_fc = 900.0
            elif t < 73.0:
                prog = (t - 12.0) / 61.0
                pluck_gain = 0.09 + 0.13 * prog
                pluck_fc = 850.0 + 1550.0 * prog
            elif t < 96.0:
                pluck_gain = 0.11
                pluck_fc = 1400.0
            elif t < 136.0:
                pluck_gain = 0.21
                pluck_fc = 2300.0
            else:
                pluck_gain = 0.21 * max(0.0, 1.0 - (t - 136.0) / 6.0)
                pluck_fc = 1800.0

            # Pad Bed: Dm9 rises 75.5s-136s, resolves to Dadd9 at 136.0s (2:16), decays by 149.5s
            if t < 24.0:
                pad_dm9_gain = 0.06 * (t / 24.0)
            elif 73.0 <= t < 75.5:
                pad_dm9_gain = 0.02
            elif t < 135.5:
                pad_dm9_gain = 0.08 + 0.11 * min(1.0, max(0.0, (t - 75.5) / 35.0))
            elif t < 136.8:
                pad_dm9_gain = 0.19 * max(0.0, 1.0 - (t - 135.5) / 1.3)
            else:
                pad_dm9_gain = 0.0

            if t < 135.5:
                pad_dadd9_gain = 0.0
            elif t < 136.8:
                pad_dadd9_gain = 0.22 * ((t - 135.5) / 1.3)
            elif t < 142.0:
                pad_dadd9_gain = 0.22
            else:
                pad_dadd9_gain = 0.22 * max(0.0, 1.0 - (t - 142.0) / 7.5)

            master_fade = 1.0
            if t < 0.04:
                master_fade = t / 0.04
            elif t > duration_s - 0.5:
                master_fade = max(0.0, (duration_s - t) / 0.5)

        # --- Layer 1: Sub Pulse ---
        sub_val = 0.0
        if sub_gain > 0.0:
            beat_pos = (i % samples_per_beat) / samples_per_beat
            # Sidechain duck on downbeat, pumping back up smoothly
            sidechain = 0.28 + 0.72 * min(1.0, beat_pos / 0.35)
            s1 = sin_lut[int(sub1_ph) & lut_mask]
            s2 = tri_lut[int(sub2_ph) & lut_mask] * 0.45 * octave_punch
            raw_sub = s1 + s2
            sub_lp_y += sub_lp_alpha * (raw_sub - sub_lp_y)
            sub_val = sub_lp_y * sidechain * sub_gain
        sub1_ph = (sub1_ph + sub1_inc) % lut_size
        sub2_ph = (sub2_ph + sub2_inc) % lut_size

        # --- Layer 2: Clockwork Pluck ---
        pluck_l = 0.0
        pluck_r = 0.0
        if pluck_gain > 0.0:
            step_idx = i // samples_per_16th
            step_sample = i % samples_per_16th
            note_f = arp_freqs[step_idx % 6]
            pluck_inc = note_f * lut_size / SR
            pluck_ph = (pluck_ph + pluck_inc) % lut_size
            idx = int(pluck_ph) & lut_mask
            # Square/sine hybrid
            sq = 1.0 if idx < (lut_size >> 1) else -1.0
            raw_p = 0.55 * sin_lut[idx] + 0.45 * sq
            # 45ms exponential decay
            env_p = math.exp(-(step_sample / SR) / 0.045)
            raw_p *= env_p
            # Bandpass: 1-pole HP + 1-pole LP
            pluck_hp_y = pluck_hp_alpha * (pluck_hp_y + raw_p - pluck_hp_prev_x)
            pluck_hp_prev_x = raw_p
            lp_a = 1.0 - math.exp(-TWO_PI * pluck_fc / SR)
            pluck_lp_y += lp_a * (pluck_hp_y - pluck_lp_y)
            p_sig = pluck_lp_y * pluck_gain
            pan = -0.22 if (step_idx & 1) == 0 else 0.22
            pluck_l = p_sig * (1.0 - pan)
            pluck_r = p_sig * (1.0 + pan)

        # --- Layer 3: Dark Pad Bed ---
        lfo_val = 0.78 + 0.22 * sin_lut[int(lfo_ph) & lut_mask]
        lfo_ph = (lfo_ph + lfo_inc) % lut_size
        pad_raw_l = 0.0
        pad_raw_r = 0.0
        if pad_dm9_gain > 0.0:
            acc_l = 0.0
            acc_r = 0.0
            for k in range(5):
                inc_dn, inc_up = pad_dm9_incs[k]
                p_dn = (pad_dm9_phs[k][0] + inc_dn) % lut_size
                p_up = (pad_dm9_phs[k][1] + inc_up) % lut_size
                pad_dm9_phs[k][0] = p_dn
                pad_dm9_phs[k][1] = p_up
                # Saw + tri blend for rich warm analog pad
                saw_dn = (p_dn / lut_size) * 2.0 - 1.0
                saw_up = (p_up / lut_size) * 2.0 - 1.0
                acc_l += saw_dn * 0.65 + saw_up * 0.35
                acc_r += saw_up * 0.65 + saw_dn * 0.35
            pad_raw_l += (acc_l * 0.2) * pad_dm9_gain
            pad_raw_r += (acc_r * 0.2) * pad_dm9_gain

        if pad_dadd9_gain > 0.0:
            acc_l = 0.0
            acc_r = 0.0
            for k in range(4):
                inc_dn, inc_up = pad_dadd9_incs[k]
                p_dn = (pad_dadd9_phs[k][0] + inc_dn) % lut_size
                p_up = (pad_dadd9_phs[k][1] + inc_up) % lut_size
                pad_dadd9_phs[k][0] = p_dn
                pad_dadd9_phs[k][1] = p_up
                saw_dn = (p_dn / lut_size) * 2.0 - 1.0
                saw_up = (p_up / lut_size) * 2.0 - 1.0
                acc_l += saw_dn * 0.65 + saw_up * 0.35
                acc_r += saw_up * 0.65 + saw_dn * 0.35
            pad_raw_l += (acc_l * 0.24) * pad_dadd9_gain
            pad_raw_r += (acc_r * 0.24) * pad_dadd9_gain

        pad_lp_l += pad_lp_alpha * (pad_raw_l - pad_lp_l)
        pad_lp_r += pad_lp_alpha * (pad_raw_r - pad_lp_r)

        mix_l = (sub_val + pluck_l + pad_lp_l * lfo_val) * master_fade
        mix_r = (sub_val + pluck_r + pad_lp_r * lfo_val) * master_fade

        out_l[i] = mix_l
        out_r[i] = mix_r

    return out_l, out_r


def main() -> None:
    out_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "audio")
    os.makedirs(out_dir, exist_ok=True)

    print("Synthesizing public/audio/music.wav (150.0s, 48kHz stereo)...")
    l_main, r_main = synthesize_music(150.0, is_short=False)
    write_stereo_wav(os.path.join(out_dir, "music.wav"), l_main, r_main)

    print("Synthesizing public/audio/short_music.wav (15.0s, 48kHz stereo)...")
    l_short, r_short = synthesize_music(15.0, is_short=True)
    write_stereo_wav(os.path.join(out_dir, "short_music.wav"), l_short, r_short)

    sfx_builders = {
        "sfx_tick.wav": make_sfx_tick,
        "sfx_whoosh.wav": make_sfx_whoosh,
        "sfx_stamp_pass.wav": make_sfx_stamp_pass,
        "sfx_alarm_reject.wav": make_sfx_alarm_reject,
        "sfx_diff_insert.wav": make_sfx_diff_insert,
        "sfx_radar_ping.wav": make_sfx_radar_ping,
    }
    for fname, fn in sfx_builders.items():
        print(f"Synthesizing public/audio/{fname}...")
        l_s, r_s = fn()
        write_stereo_wav(os.path.join(out_dir, fname), l_s, r_s)

    print("Audio synthesis complete.")


if __name__ == "__main__":
    main()
