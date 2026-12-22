#!/bin/sh
# Joins the source pieces in src/ (in name order) into one page: public/index.html
cd "$(dirname "$0")" && cat src/* > public/index.html && echo "Built public/index.html"
