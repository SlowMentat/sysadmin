FROM httpd:2.4
RUN apt-get update && apt-get install -y --no-install-recommends libapache2-mod-jk
COPY ./site.com /var/www/
#COPY ./httpd/conf/httpd.conf /usr/local/apache2/conf/httpd.conf
#COPY ./httpd/conf/extra/httpd-ssl.conf /usr/local/apache2/conf/extra/httpd-ssl.conf
#COPY ./
EXPOSE 80 443
CMD ["apachectl", "-k", "start", "-DFOREGROUND"]
