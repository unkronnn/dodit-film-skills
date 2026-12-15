#!/usr/bin/env python3
"""
DODIT Film Skills — Copyright-Free Procedural Horror Ambient Synthesizer
Uses Python standard library only (zero external packages).

Usage:
  python3 scripts/soundscape-template.py --out public/audio/ep01/sfx --part1 70 --part2 72 --part3 70
"""

import argparse
import math
import os
import random
import struct
import wave

SAMPLE_RATE = 44100


def clamp(v: float) -> float:
    return max(-0.98, min(0.98, v))


def write_wav(out_dir: str, filename: str, samples_l: list[float], samples_r: list[float] | None = None) -> None:
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, filename)
    if samples_r is None:
        samples_r = samples_l
    n = min(len(samples_l), len(samples_r))
    buf = bytearray(n * 4)
    for i in range(n):
        struct.pack_into("<hh", buf, i * 4, int(clamp(samples_l[i]) * 32767), int(clamp(samples_r[i]) * 32767))
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(buf)
    print(f"  [WAV] {filename} ({n / SAMPLE_RATE:.1f}s)")


def make_filtered_noise(duration: float, alpha: float, seed: int = 42) -> list[float]:
    rng = random.Random(seed)
    n = int(duration * SAMPLE_RATE)
    out = [0.0] * n
    y = 0.0
    for i in range(n):
        x = rng.uniform(-1.0, 1.0)
        y = y + alpha * (x - y)
        out[i] = y
    return out


def env_fade(t: float, duration: float, fade_in: float = 0.9, fade_out: float = 1.6) -> float:
    e = 1.0
    if fade_in > 0 and t < fade_in:
        e *= t / fade_in
    if fade_out > 0 and t > duration - fade_out:
        e *= max(0.0, (duration - t) / fade_out)
    return e


def add_dread_bell(buf_l: list[float], buf_r: list[float], start_sec: float, freq: float, amp: float, decay: float = 1.4, pan: float = 0.0) -> None:
    start_idx = int(start_sec * SAMPLE_RATE)
    dur_samples = int(min(decay * 5.0, 4.5) * SAMPLE_RATE)
    gain_l = amp * (0.5 - 0.35 * pan)
    gain_r = amp * (0.5 + 0.35 * pan)
    for k in range(dur_samples):
        idx = start_idx + k
        if idx >= len(buf_l):
            break
        t = k / SAMPLE_RATE
        env = min(1.0, t / 0.015) * math.exp(-t / decay)
        sig = (
            math.sin(2.0 * math.pi * freq * t) * 0.62 * env
            + math.sin(2.0 * math.pi * (freq * 1.498) * t) * 0.24 * math.exp(-t / (decay * 0.65))
            + math.sin(2.0 * math.pi * (freq * 2.756) * t) * 0.14 * math.exp(-t / (decay * 0.35))
        )
        buf_l[idx] += sig * gain_l
        buf_r[idx] += sig * gain_r


def synth_horror_bed(out_dir: str, filename: str, duration: float, rain_level: float, wind_level: float, tension: float, bell_marks: list[float], seed: int) -> None:
    n = int(duration * SAMPLE_RATE)
    wind_l = make_filtered_noise(duration, 0.045, seed=seed)
    wind_r = make_filtered_noise(duration, 0.052, seed=seed + 1)
    rain_n = make_filtered_noise(duration, 0.24, seed=seed + 2) if rain_level > 0 else [0.0] * n
    l_ch = [0.0] * n
    r_ch = [0.0] * n

    for i in range(n):
        t = i / SAMPLE_RATE
        fade = env_fade(t, duration)
        drone = (
            math.sin(2.0 * math.pi * 48.0 * t) * 0.20
            + math.sin(2.0 * math.pi * 48.55 * t) * 0.13
            + math.sin(2.0 * math.pi * 72.0 * t) * (0.04 + 0.06 * tension)
        ) * (0.76 + 0.24 * math.sin(2.0 * math.pi * 0.11 * t))
        gust = 0.72 + 0.28 * math.sin(2.0 * math.pi * 0.15 * t + 0.4)
        l_ch[i] = (drone + wind_l[i] * 0.36 * wind_level * gust + rain_n[i] * 0.12 * rain_level) * fade * 0.62
        r_ch[i] = (drone + wind_r[i] * 0.36 * wind_level * (1.0 - 0.12 * math.sin(2.0 * math.pi * 0.15 * t)) + rain_n[i] * 0.12 * rain_level) * fade * 0.62

    freqs = [196.0, 174.6, 155.6, 146.8]
    for idx, mark in enumerate(bell_marks):
        if mark < duration - 2.0:
            add_dread_bell(l_ch, r_ch, mark, freqs[idx % len(freqs)], 0.15 + 0.04 * tension, 1.3, -0.25 if idx % 2 == 0 else 0.25)

    write_wav(out_dir, filename, l_ch, r_ch)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True, help="Output folder for WAV ambient beds")
    parser.add_argument("--part1", type=float, default=72.0)
    parser.add_argument("--part2", type=float, default=72.0)
    parser.add_argument("--part3", type=float, default=72.0)
    args = parser.parse_args()

    print(f"Generating copyright-free ambient beds -> {args.out}")
    synth_horror_bed(args.out, "ambient_part1.wav", args.part1, 0.32, 0.48, 0.50, [24.0, 48.0], 101)
    synth_horror_bed(args.out, "ambient_part2.wav", args.part2, 0.24, 0.42, 0.85, [18.0, 38.0, 54.0], 202)
    synth_horror_bed(args.out, "ambient_part3.wav", args.part3, 0.14, 0.38, 0.70, [32.0, 52.0], 303)
    print("Done.")


if __name__ == "__main__":
    main()
