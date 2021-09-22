# Exit on Error
set -e

# Setup certs
printf "========== Setting up logstash certs ==========\n"
printf "===============================================\n"

# Extract compatible ca.crt from elastic-stack-ca.p12 for ssl/tls commucnication with elasticsearch nodes
printf "\nExtracing ca.crt from elasticsearch elastic-stack-ca.p12"
openssl pkcs12 -in /secrets/elastic-stack-ca.p12 -out /secrets/logstash/elastic-stack-ca.crt -nokeys


printf "======= Finished setting up logstash certs =========\n"
printf "====================================================\n"
