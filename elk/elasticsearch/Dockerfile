ARG ELK_VERSION
FROM docker.elastic.co/elasticsearch/elasticsearch:${ELK_VERSION}

# Used by the one-shot es-init service, see docker-compose.yml
COPY util/ini-indices.sh /usr/local/bin/ini-indices.sh
COPY util/mapping_backup/*.json /mappings/
