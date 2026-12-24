#!/usr/bin/env python3
"""View an image by asking a local Ollama vision model to describe it.

WHY THIS EXISTS
---------------
Cline 3.0.77 blocks ``read_files`` image input for the custom Ollama model
``lina-glimmer:latest``: the model is registered in the Cline catalog with
``modelSupportsImages=false``, and that flag is resolved at session start.
Ollama itself, however, reports vision capabilities for the very same model
(``capabilities`` includes ``vision`` alongside ``completion``, ``tools``
and ``thinking``). In other words, the block is a Cline-side gate, not a
capability limit of the model.

This script bypasses that gate by talking to Ollama directly: it base64-
encodes the image and POSTs it to ``http://localhost:11434/api/chat``,
using only the Python standard library. It was verified on 2026-12-24 with
a throwaway script of the same shape, which produced a correct description
of a demo screenshot in ~48 seconds.

USAGE
-----
    python3 .claude/tools/see_image.py screenshot.png
    python3 .claude/tools/see_image.py screenshot.png --prompt "What text is visible?"
    python3 .claude/tools/see_image.py screenshot.png --model lina:latest
    python3 .claude/tools/see_image.py screenshot.png --json
    OLLAMA_MODEL=lina:latest OLLAMA_HOST=http://localhost:11434 \\
        python3 .claude/tools/see_image.py screenshot.png

The model's answer is printed to stdout. A one-line diagnostic (model,
latency, and ``prompt_eval_count``/``eval_count`` when the API reports
them) goes to stderr. With ``--json``, stdout carries the raw JSON
response instead of just the extracted answer. The process exits
non-zero, with a clear stderr message, on a missing file, an unreachable
Ollama server, an HTTP error, or an empty answer.

LIMITS
------
* A local Ollama server must be reachable (default
  ``http://localhost:11434``); no packages are installed and no server is
  started by this script.
* Latency is typically ~30-60 seconds for a vision model on this hardware,
  hence the generous 240-second default timeout.
* Model output is fallible: descriptions, transcriptions and factual
  claims must be corroborated against the source (DOM, code, other
  screenshots) before acting on them.
"""

import argparse
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request

DEFAULT_MODEL = "lina-glimmer:latest"
DEFAULT_HOST = "http://localhost:11434"
DEFAULT_TIMEOUT = 240

DEFAULT_PROMPT = (
    "Describe this image in detail. Cover the overall layout, the header, "
    "navigation, badges and icons, and the shapes and colors used. "
    "Mention any text that is clearly legible."
)


def build_parser():
    parser = argparse.ArgumentParser(
        description=(
            "Describe an image using a local Ollama vision model "
            "(bypasses Cline's read_files image gate)."
        )
    )
    parser.add_argument("image_path", help="Path to the image file (e.g. PNG).")
    parser.add_argument(
        "--prompt",
        default=DEFAULT_PROMPT,
        help="Prompt sent to the model (default: detailed description).",
    )
    parser.add_argument(
        "--model",
        default=os.environ.get("OLLAMA_MODEL") or DEFAULT_MODEL,
        help="Ollama model name (default: $OLLAMA_MODEL or %s)." % DEFAULT_MODEL,
    )
    parser.add_argument(
        "--timeout",
        type=float,
        default=DEFAULT_TIMEOUT,
        help="HTTP request timeout in seconds (default: %(default)s).",
    )
    parser.add_argument(
        "--host",
        default=os.environ.get("OLLAMA_HOST") or DEFAULT_HOST,
        help="Ollama base URL (default: $OLLAMA_HOST or %s)." % DEFAULT_HOST,
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Print the raw JSON response instead of just the answer.",
    )
    return parser


def fail(message, code=1):
    print("see_image: error: %s" % message, file=sys.stderr)
    return code


def main(argv=None):
    args = build_parser().parse_args(argv)

    if not os.path.isfile(args.image_path):
        return fail("image file not found: %s" % args.image_path, code=2)
    try:
        with open(args.image_path, "rb") as handle:
            image_bytes = handle.read()
    except OSError as exc:
        return fail("cannot read image file %s: %s" % (args.image_path, exc))
    if not image_bytes:
        return fail("image file is empty: %s" % args.image_path)

    payload = {
        "model": args.model,
        "messages": [
            {
                "role": "user",
                "content": args.prompt,
                "images": [base64.b64encode(image_bytes).decode("ascii")],
            }
        ],
        "stream": False,
    }
    host = args.host.rstrip("/")
    request = urllib.request.Request(
        "%s/api/chat" % host,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    started = time.monotonic()
    try:
        with urllib.request.urlopen(request, timeout=args.timeout) as response:
            raw_body = response.read()
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            detail = ": " + exc.read().decode("utf-8", errors="replace").strip()
        except OSError:
            pass
        return fail("Ollama HTTP error %s from %s%s" % (exc.code, host, detail))
    except (urllib.error.URLError, TimeoutError, ConnectionError, OSError) as exc:
        return fail(
            "cannot reach Ollama at %s (is it running?): %s" % (host, exc)
        )
    latency = time.monotonic() - started

    try:
        data = json.loads(raw_body.decode("utf-8"))
    except (ValueError, UnicodeDecodeError) as exc:
        return fail("invalid JSON response from Ollama: %s" % exc)
    if not isinstance(data, dict):
        return fail("unexpected response shape from Ollama: not a JSON object")

    message = data.get("message")
    answer = message.get("content", "") if isinstance(message, dict) else ""
    if not isinstance(answer, str) or not answer.strip():
        return fail("Ollama returned an empty answer for model %s" % args.model)

    diagnostic = "see_image: model=%s latency=%.1fs" % (args.model, latency)
    if "prompt_eval_count" in data:
        diagnostic += " prompt_eval_count=%s" % data["prompt_eval_count"]
    if "eval_count" in data:
        diagnostic += " eval_count=%s" % data["eval_count"]
    print(diagnostic, file=sys.stderr)

    if args.json:
        print(json.dumps(data, indent=2, ensure_ascii=False))
    else:
        print(answer)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

