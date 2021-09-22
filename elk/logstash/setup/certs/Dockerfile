ARG ELK_VERSION



FROM docker.elastic.co/logstash/logstash:${ELK_VERSION}
# MAINTAINER DevenBryant <devenb@fitscene.app>
#
# Build image for setting up any certs logstash may require
# This Dockerfile is used as the build context for the logstash-certs service in docker-compose.setup.yml

USER "0"
RUN yum install openssl -y

