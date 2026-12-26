#!/bin/bash
cd "$(dirname "$0")"; export OMP_NUM_THREADS=1
{ python3 patron.py $1 && blender -b -noaudio -t 1 -P tela.py -- $1 2>&1 | grep -E "TELA|Error|error" ; python3 zapatos.py $1; blender -b -noaudio -t 1 -P montar.py -- $1 2>&1 | grep -E "MONT|Error|error|Trace|File|line" | tail -6; } > l_$1.log 2>&1
