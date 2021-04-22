FROM certbot/certbot:latest
MAINTAINER Deven Bryant <devenb@fitscene.app>
#ADD ./dummycert/live /etc/letsencrypt/

#ENTRYPOINT ["certbot", "certonly"]
#CMD ["certbot", "certonly", "--webroot", "--agree-dev-preview", "--agree-tos", "--renew-by-default", "--standalone", "--standalone-supported-challenges http-01", "--http-01-port ${CERTBOT_PORT}", "--server https://acme-v01.api.letsencrypt.org/directory", "-d ${DOMAIN}"]
ENTRYPOINT ["/true"]
