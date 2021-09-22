ARG ELK_VERSION

FROM docker.elastic.co/elasticsearch/elasticsearch:${ELK_VERSION}
MAINTAINER DevenBryant <devenb@fitscene.app>
RUN rm -rf /usr/share/elasticsearch/util/*
ADD util/ /usr/share/elasticsearch/util
RUN yum update -y
RUN yum install -y python3
RUN yum install -y net-tools
#RUN bin/elasticsearch-plugin install x-pack
#RUN ls bin
RUN bin/elasticsearch-users useradd admin -p REDACTED -r superuser
EXPOSE 9200
# Removes the default logstash.conf necessary for when adding a custom config
#RUN rm -f /usr/share/logstash/pipeline/logstash.conf
#ADD pipeline/ /usr/share/logstash/pipeline/
#ADD config/ /usr/share/logstash/config/
