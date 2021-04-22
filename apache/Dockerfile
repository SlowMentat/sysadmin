FROM httpd:2.4
MAINTAINER DevenBryant <devenb@fitscene.app>

ENV DEBIAN_FRONTEND noninteractive
ENV LETSENCRYPT_HOME /etc/letsencrypt
#ENV DOMAIN "fitscene.app"
ENV WEBMASTER_MAIL "devenb@fitscene.app"
#ENV APP_NAME "spring-boot-application"
#ENV CERTBOT_PORT "81" 
ADD ./dummycert/live /etc/letsencrypt/live/
#ADD ./conf/httpd.conf /usr/local/apache2/conf/
#ADD ./conf/extra/httpd-ssl.conf /usr/local/apache2/conf/extra/

# Install mod-jk libraries
RUN apt-get -y update && \
    apt-get install -y --no-install-recommends libapache2-mod-jk apache2
RUN a2enmod proxy 
RUN a2enmod proxy_http
RUN a2enmod jk
RUN a2enmod ssl
RUN echo DOMAIN=$DOMAIN >> /etc/apache2/envvars
RUN echo APP_NAME=$APP_NAME >> /etc/apache2/envvars
#RUN a2ensite httpd-ssl.conf

# 
COPY ./site.com /var/www/site.com/
#COPY ./httpd/conf/httpd.conf /usr/local/apache2/conf/httpd.conf
#COPY ./httpd/conf/extra/httpd-ssl.conf /usr/local/apache2/conf/extra/httpd-ssl.conf
#COPY ./
EXPOSE 80 443
CMD ["apachectl", "-k", "start", "-DFOREGROUND"]
