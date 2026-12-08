#!/usr/bin/env bash
set -euo pipefail

if (( $# != 2 )); then
  printf 'Usage: npm run art:convert -- <source-image> <catalogue-id>\n' >&2
  exit 2
fi

source_image=$1
id=$2
if [[ ! -f $source_image ]]; then
  printf 'Source image not found: %s\n' "$source_image" >&2
  exit 1
fi
if [[ ! $id =~ ^[a-z0-9][a-z0-9_-]+$ || $id == *-thumb ]]; then
  printf 'Expected a lowercase catalogue ID, for example weapon--shortsword.\n' >&2
  exit 2
fi
if ! command -v cwebp >/dev/null; then
  printf 'Install cwebp from the libwebp tools before converting artwork.\n' >&2
  exit 1
fi

[[ $source_image == /* ]] || source_image=$PWD/$source_image
art_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../static/art" && pwd -P)
full=$id.webp
thumbnail=$id-thumb.webp
for name in "$full" "$thumbnail"; do
  if [[ -e $art_dir/$name || -L $art_dir/$name ]]; then
    printf 'Artwork already exists: static/art/%s\n' "$name" >&2
    exit 1
  fi
done

temporary=$(mktemp -d "$art_dir/.convert.XXXXXXXX")
cleanup() {
  if [[ $temporary/$full -ef $art_dir/$full && ! $temporary/$thumbnail -ef $art_dir/$thumbnail ]]; then
    rm -- "$art_dir/$full"
  fi
  rm -rf -- "$temporary"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

cwebp_settings=(-preset picture -q 86 -m 6 -sharp_yuv -mt -quiet)
cwebp "${cwebp_settings[@]}" -resize 620 0 "$source_image" -o "$temporary/$full"
cwebp "${cwebp_settings[@]}" -resize 132 0 "$source_image" -o "$temporary/$thumbnail"

# Hard links publish the completed files without overwriting existing artwork.
ln -- "$temporary/$full" "$art_dir/"
ln -- "$temporary/$thumbnail" "$art_dir/"
printf 'Created static/art/%s and static/art/%s\n' "$full" "$thumbnail"
