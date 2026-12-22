for i in 1 2 3 4; do node make.mjs $i 4 0.8 & done; wait
for i in 1 2 3 4; do node make.mjs $i 4 2.5 again 10 & done; wait
for i in 1 2 3 4; do node make.mjs $i 4 5 again 3 & done; wait
node choose.mjs
