#!/bin/bash

echo "Setting up keystore"
docker-compose -f docker-compose.setup.yml run --rm keystore
echo "Setting up certs"
docker-compose -f docker-compose.setup.yml run --rm certs
echo "Setting up logstash keystore"
docker-compose -f docker-compose.setup.yml run -rm logstash-keystore
