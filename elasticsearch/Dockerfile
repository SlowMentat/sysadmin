FROM docker.elastic.co/elasticsearch/elasticsearch:7.12.1
MAINTAINER DevenBryant <devenb@fitscene.app>

# Removes the default logstash.conf necessary for when adding a custom config
RUN rm -f /usr/share/logstash/pipeline/logstash.conf
ADD pipeline/ /usr/share/logstash/pipeline/
ADD config/ /usr/share/logstash/config/
