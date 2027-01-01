#!/usr/bin/env python3
"""Generate pre-recorded neural-voice MP3 clips for a lab folder via uvx edge-tts.

Usage:
    python3 scripts/generate-lab-voice.py rocket-cart-lab
    python3 scripts/generate-lab-voice.py castle-crash-lab --lang es
    python3 scripts/generate-lab-voice.py filamech-distance-lab --lang fa
    python3 scripts/generate-lab-voice.py truck-stop-lab --force
"""
import argparse
import concurrent.futures
import json
import pathlib
import subprocess
import sys
import time

VOICES = {
    "andrew": ("en-US-AndrewNeural", "voice-scripts.json", "en"),
    "ava": ("en-US-AvaNeural", "voice-scripts.json", "en"),
    "jorge": ("es-MX-JorgeNeural", "voice-scripts.es.json", "es"),
    "dalia": ("es-MX-DaliaNeural", "voice-scripts.es.json", "es"),
    "farid": ("fa-IR-FaridNeural", "voice-scripts.fa.json", "fa"),
    "dilara": ("fa-IR-DilaraNeural", "voice-scripts.fa.json", "fa"),
}

EXTRA_MANIFESTS = [
    ("es", "voice-scripts.es.json"),
    ("fa", "voice-scripts.fa.json"),
]


def generate_one(lab_dir: pathlib.Path, voice_key: str, voice_id: str, clip_id: str, text: str, force: bool):
    out_dir = lab_dir / "audio" / "voice" / voice_key
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{clip_id}.mp3"

    if not force and out_path.exists() and out_path.stat().st_size > 1000:
        return (voice_key, clip_id, "skipped", out_path.stat().st_size)

    cmd = [
        "uvx", "--from", "edge-tts", "edge-tts",
        "--voice", voice_id,
        "--text", text,
        "--write-media", str(out_path),
    ]
    last_err = ""
    for attempt in range(1, 5):
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
            if proc.returncode == 0 and out_path.exists() and out_path.stat().st_size > 1000:
                return (voice_key, clip_id, "ok", out_path.stat().st_size)
            last_err = (proc.stderr or proc.stdout or f"exit {proc.returncode}").strip()
        except subprocess.TimeoutExpired:
            last_err = "timeout after 30s"
        time.sleep(2.0 * attempt)
    return (voice_key, clip_id, f"error: {last_err}", 0)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("lab", help="Lab folder path relative to repo root")
    parser.add_argument("--lang", choices=["all", "en", "es", "fa"], default="all", help="Which language voices to generate")
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 clips")
    parser.add_argument("--workers", type=int, default=3)
    args = parser.parse_args()

    repo = pathlib.Path(__file__).resolve().parent.parent
    lab_dir = (repo / args.lab).resolve()
    audio_dir = lab_dir / "audio"
    en_path = audio_dir / "voice-scripts.json"

    manifests = {}
    en_scripts = None
    if en_path.exists():
        en_scripts = json.loads(en_path.read_text(encoding="utf-8"))
    if args.lang in ("all", "en"):
        if en_scripts is None:
            print(f"Missing manifest: {en_path}", file=sys.stderr)
            sys.exit(1)
        manifests["voice-scripts.json"] = en_scripts

    for lang_code, manifest_name in EXTRA_MANIFESTS:
        if args.lang not in ("all", lang_code):
            continue
        m_path = audio_dir / manifest_name
        if m_path.exists():
            lang_scripts = json.loads(m_path.read_text(encoding="utf-8"))
            manifests[manifest_name] = lang_scripts
            if en_scripts is not None:
                en_keys = set(en_scripts.keys())
                lang_keys = set(lang_scripts.keys())
                missing = sorted(en_keys - lang_keys)
                extra = sorted(lang_keys - en_keys)
                if missing or extra:
                    print(f"Key mismatch in {m_path}:", file=sys.stderr)
                    if missing:
                        print(f"  Missing in {lang_code.upper()}: {missing}", file=sys.stderr)
                    if extra:
                        print(f"  Extra in {lang_code.upper()}:   {extra}", file=sys.stderr)
                    sys.exit(1)
        elif args.lang == lang_code:
            print(f"Missing manifest: {m_path}", file=sys.stderr)
            sys.exit(1)
        else:
            print(f"Warning: {m_path} not found; skipping {lang_code.upper()} voices.", file=sys.stderr)

    jobs = []
    for vkey, (vid, manifest_name, vlang) in VOICES.items():
        if args.lang != "all" and vlang != args.lang:
            continue
        if manifest_name not in manifests:
            continue
        for cid, text in manifests[manifest_name].items():
            jobs.append((lab_dir, vkey, vid, cid, text, args.force))

    if not jobs:
        print("No jobs to run.", file=sys.stderr)
        sys.exit(1)

    ok = skipped = failed = 0
    errors = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        for vkey, cid, status, size in pool.map(lambda j: generate_one(*j), jobs):
            if status == "ok":
                ok += 1
                print(f"  [ok] {vkey}/{cid}.mp3 ({size // 1024} KB)")
            elif status == "skipped":
                skipped += 1
                print(f"  [skip] {vkey}/{cid}.mp3 ({size // 1024} KB)")
            else:
                failed += 1
                errors.append(f"{vkey}/{cid}: {status}")
                print(f"  [FAIL] {vkey}/{cid}.mp3 -> {status}", file=sys.stderr)

    print(f"\nDone for {args.lab}: {ok} generated, {skipped} skipped, {failed} failed.")
    if errors:
        sys.exit(1)


if __name__ == "__main__":
    main()
