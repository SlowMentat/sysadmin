FROM mysql:latest

MAINTAINER devenb@fitscene.app

COPY schema.sql /docker-entrypoint-initdb.d
COPY set-env-vars.sh /usr/local/bin/
#CMD ["/bin/bash", "-c", "source set-env-vars.sh"]
EXPOSE 3306

