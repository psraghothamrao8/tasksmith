#!/bin/bash
# Tasksmith verifier: copies the hidden feature tests in, runs the whole suite once,
# and scores fail_to_pass / pass_to_pass (see grade.py). No network needed.
mkdir -p /logs/verifier
python3 /tests/grade.py || echo 0.0 > /logs/verifier/reward.txt
