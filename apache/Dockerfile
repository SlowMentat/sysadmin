FROM httpd:2.4
MAINTAINER DevenBryant <devenb@fitscene.app>

ENV DEBIAN_FRONTEND noninteractive
ENV LETSENCRYPT_HOME /etc/letsencrypt
ENV WEBMASTER_MAIL "devenb@fitscene.app"
ENV APP_NAME "spring-boot-application"

COPY ./site.com /var/www/site.com/
COPY ./container-startup.sh /etc/bin/
# Install mod-jk libraries
RUN apt-get -y update && \
    apt-get install -y --no-install-recommends libapache2-mod-jk apache2
RUN a2enmod proxy 
RUN a2enmod proxy_http
RUN a2enmod jk
RUN a2enmod ssl
RUN echo DOMAIN=$DOMAIN >> /etc/apache2/envvars
RUN echo APP_NAME=$APP_NAME >> /etc/apache2/envvars
#RUN ln -s /usr/images /var/www/site.com/dist/

EXPOSE 80 443
CMD ["/etc/bin/container-startup.sh"]
#CMD ["apachectl", "-k", "start", "-DFOREGROUND"]
