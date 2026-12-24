#!/bin/sh
# Renders every picture of the flower lesson. DRAFT=1 or 2 gives quick, rough versions.
cd "$(dirname "$0")"; O=${1:-../../../assets/biology/flower_hand_1224_v1}; mkdir -p "$O"
python3 peach.py "$O/peach.webp"
python3 pistils.py "$O" pistil single multi multiFruit ovule ovuleCoat
python3 sprites.py "$O" lily blossom marigold marigoldUV bee beePollen wing cornTassel cornEar tweezers scalpel lilyAnther grain grainLily ovuleModel
