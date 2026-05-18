#!/bin/sh

python /workspace/main.py < /workspace/input.txt > /workspace/output.txt 2> /workspace/error.txt
exit_code=$?
echo $exit_code > /workspace/exitcode.txt
python /workspace/measure_memory.py > /workspace/memory.txt 2>/dev/null
