ARG ELK_VERSION



FROM docker.elastic.co/logstash/logstash:${ELK_VERSION}
# MAINTAINER DevenBryant <devenb@fitscene.app>
# 
# # Removes the default logstash.conf necessary for when adding a custom config
#RUN rm -f /usr/share/logstash/pipeline/logstash.conf
USER "0"
RUN yum install openssl -y
RUN rm -f /usr/share/logstash/pipeline/logstash.conf
#ADD pipeline/* /usr/share/logstash/pipeline/
#ADD config/* /usr/share/logstash/config/
#ADD mysql-connector-java-*.jar /usr/share/logstash/

#Extract CA.crt from elasticsearch generated PK12
#RUN openssl pkcs12 -in /secrets/elastic-stack-ca.p12 -out /secrets/logstash/elastic-stack-ca.crt -nokeys

#ADD logstash.keystore /usr/share/logstash/config/logstash.keystore
# 
# RUN export MYSQL_USER=$(cat $MYSQL_USER_FILE)
# RUN export MYSQL_PASSWORD=$(cat $MYSQL_PASSWORD_FILE)
# RUN export MYSQL_DATABASE=$(cat $MYSQL_DATABASE_FILE)
