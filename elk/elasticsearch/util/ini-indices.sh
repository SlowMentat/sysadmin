#!/bin/bash

printf "\n\n======= Creating elasticsearch indices =======\n"
printf "==============================================\n\n"
pip3 install requests
python3 /usr/share/elasticsearch/util/create_indices.py

#printf "======= Setting up roles and privileges =======\n"
#printf "===============================================\n\n"
#curl -X POST "localhost:9200/_security/api_key?pretty" -H 'Content-Type: application/json' -d'
#{
#	"name": "logstash_host001", 
#	"role_descriptors": {
#		"logstash_writer": { 
#			"cluster": ["monitor", "manage_ilm", "read_ilm"],
#			"index": [{
#				"names": ["logstash-*"],
#				"privileges": ["view_index_metadata", "create_doc"]
#			}]
#		}
#	}
#}'
									    
