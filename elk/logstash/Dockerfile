ARG ELK_VERSION
FROM docker.elastic.co/logstash/logstash:${ELK_VERSION}

RUN rm -f /usr/share/logstash/pipeline/logstash.conf
COPY --chown=logstash:root pipeline/mysql.conf /usr/share/logstash/pipeline/
COPY --chown=logstash:root config/logstash.yml /usr/share/logstash/config/
ADD --chmod=644 https://repo1.maven.org/maven2/mysql/mysql-connector-java/8.0.28/mysql-connector-java-8.0.28.jar /usr/share/logstash/mysql-connector-java.jar
