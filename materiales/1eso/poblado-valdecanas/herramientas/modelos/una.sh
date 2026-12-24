#!/bin/bash
cd "$(dirname "$0")"; export OMP_NUM_THREADS=1
python3 patron.py $1 && blender -b -noaudio -t 1 -P tela.py -- $1 2>&1 | grep -E "TELA|Error|error"
