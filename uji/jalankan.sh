#!/bin/sh
# Uji inti firmware di komputer. Butuh g++ dan libmbedtls-dev.
set -e
cd "$(dirname "$0")"
g++ -std=c++17 -O1 -Wno-deprecated-declarations -o /tmp/uji_inti uji_inti.cpp -lmbedcrypto
/tmp/uji_inti
