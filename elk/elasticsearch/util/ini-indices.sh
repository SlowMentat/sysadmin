#!/bin/bash

printf "======= Creating elasticsearch indices =======\n"
printf "==============================================\n"
pip3 install requests
python3 /usr/share/elasticsearch/util/create_indices.py

