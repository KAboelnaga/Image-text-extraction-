#!/usr/bin/env python3
import os
import re
import sys
import json
import time
import base64
import argparse
from pathlib import Path

try:
	import requests
except ImportError:
	print("Missing dependency: requests. Install with: pip install -r requirements.txt", file=sys.stderr)
	sys.exit(1)

OPENAI_IMAGES_URL = "https://api.openai.com/v1/images/generations"

# In-script API key override. Set to your key to force use of this value.
API_KEY_OVERRIDE = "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"


def read_key_from_config_js() -> str:
	"""Attempt to extract OPENAI_API_KEY from config.js for convenience."""
	cfg_path = Path(__file__).parent / "config.js"
	if not cfg_path.exists():
		return ""
	try:
		text = cfg_path.read_text(encoding="utf-8", errors="ignore")
		m = re.search(r"OPENAI_API_KEY:\s*'([^']+)'", text)
		if m:
			val = m.group(1).strip()
			# Accept any value that is not the placeholder
			if val and not val.startswith('your-openai-api-key-here'):
				return val
	except Exception:
		return ""
	return ""


def get_api_key() -> str:
	# 1) Use in-script override if set
	if API_KEY_OVERRIDE.strip():
		return API_KEY_OVERRIDE.strip()
	# 2) Environment variable OPENAI_API_KEY
	key = os.environ.get("OPENAI_API_KEY", "").strip()
	if key:
		return key
	# 3) Fallback to config.js parsing
	return read_key_from_config_js()


def generate_image(prompt: str, model: str = "gpt-image-1", size: str = "1024x1024", timeout: int = 60) -> bytes:
	api_key = get_api_key()
	if not api_key:
		raise RuntimeError("OpenAI API key not found. Set OPENAI_API_KEY or add it to config.js")

	headers = {
		"Authorization": f"Bearer {api_key}",
		"Content-Type": "application/json",
	}
	payload = {
		"model": model,
		"prompt": prompt,
		"size": size
	}

	resp = requests.post(OPENAI_IMAGES_URL, headers=headers, json=payload, timeout=timeout)
	if resp.status_code >= 400:
		# Handle model restriction by falling back to dall-e-3
		try:
			err = resp.json()
		except Exception:
			err = {"error": {"message": resp.text}}
		message = (err.get("error", {}) or {}).get("message", "")
		lower_msg = (message or "").lower()
		if "must be verified" in lower_msg or "organization must be verified" in lower_msg or "verified to use" in lower_msg:
			# retry with dall-e-3
			payload["model"] = "dall-e-3"
			retry = requests.post(OPENAI_IMAGES_URL, headers=headers, json=payload, timeout=timeout)
			if retry.status_code >= 400:
				try:
					j = retry.json()
				except Exception:
					j = {"error": {"message": retry.text}}
				raise RuntimeError(j.get("error", {}).get("message", f"HTTP {retry.status_code}"))
			data = retry.json()
			item = (data.get("data") or [{}])[0]
			b64 = item.get("b64_json")
			url = item.get("url")
			if b64:
				return base64.b64decode(b64)
			if url:
				dl = requests.get(url, timeout=timeout)
				dl.raise_for_status()
				return dl.content
			raise RuntimeError("No image returned from dall-e-3")
		raise RuntimeError(message or f"HTTP {resp.status_code}")

	data = resp.json()
	item = (data.get("data") or [{}])[0]
	b64 = item.get("b64_json")
	url = item.get("url")
	if b64:
		return base64.b64decode(b64)
	if url:
		dl = requests.get(url, timeout=timeout)
		dl.raise_for_status()
		return dl.content
	raise RuntimeError("No image data found in response")


def main():
	parser = argparse.ArgumentParser(description="Generate an image from text and save it.")
	parser.add_argument("prompt", nargs="?", help="Text prompt to generate the image")
	parser.add_argument("--size", default="1024x1024", help="Image size, e.g. 512x512, 1024x1024")
	parser.add_argument("--model", default="gpt-image-1", help="OpenAI image model (default: gpt-image-1; falls back to dall-e-3 if restricted)")
	parser.add_argument("--out", default="output", help="Output directory (default: output)")
	args = parser.parse_args()

	prompt = (args.prompt or "").strip()
	if not prompt:
		try:
			prompt = input("Enter prompt to generate image: ").strip()
		except KeyboardInterrupt:
			print("\nCanceled.")
			sys.exit(1)

	if not prompt:
		print("Prompt is required.", file=sys.stderr)
		sys.exit(1)

	output_dir = Path(args.out)
	output_dir.mkdir(parents=True, exist_ok=True)
	filename = f"generated-{int(time.time()*1000)}.png"
	file_path = output_dir / filename

	try:
		img_bytes = generate_image(prompt, model=args.model, size=args.size)
		file_path.write_bytes(img_bytes)
		print(str(file_path.resolve()))
	except Exception as e:
		print(f"Error: {e}", file=sys.stderr)
		sys.exit(1)


if __name__ == "__main__":
	main() 