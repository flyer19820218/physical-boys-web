#!/bin/sh
# Rebuild the joined digestive models (*_v2.glb, loops_v2.json) from the original
# atlas files. Needs: pip install numpy scipy scikit-image trimesh manifold3d
# pymeshlab libigl fast-simplification rtree. Usage: build.sh [work dir]
set -e
here=$(cd "$(dirname "$0")" && pwd);work=${1:-$(mktemp -d)};mkdir -p "$work/out";cd "$work"
node "$here/dump_atlas.mjs";node "$here/dump_routes.mjs"
# colon and ileum, foregut to bowel, pharynx, bile and pancreatic ducts, salivary ducts, vessels
for step in duct0 gut_colon gut_fore pharynx ducts saliva vessels assemble;do echo "$step";PYTHONDONTWRITEBYTECODE=1 python3 "$here/$step.py" >"$step.log" 2>&1;done
cp out/*.glb out/loops_v2.json "$here/../../../assets/biology/digestion3d/"
cd "$here/../../.."
node tools/anatomy/check_digest_path.mjs
node tools/anatomy/bake_digest_clearance.mjs --write
