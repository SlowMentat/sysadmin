#!/bin/bash
# Creates the search indices from mapping_backup/*.json. Existing indices are left alone.
set -e

es="http://${ELASTICSEARCH_HOST:-elasticsearch}:${ELASTICSEARCH_PORT:-9200}"

for mapping in /mappings/*.json; do
	index=$(basename "$mapping" .json)
	if curl -fs -o /dev/null -I "$es/$index"; then
		echo "$index: already exists"
	else
		curl -fsS -o /dev/null -X PUT -H 'Content-Type: application/json' --data-binary "@$mapping" "$es/$index"
		echo "$index: created"
	fi
done

curl -fsS -o /dev/null -X PUT -H 'Content-Type: application/json' "$es/_all/_settings" -d '{"index.number_of_replicas": 0}'
