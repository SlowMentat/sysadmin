#!/bin/sh

# Create symbolic links
echo Creating symbolic links
ln -s /usr/images /var/www/site.com/dist

echo Changing user:group permissions to ${UID}:${GID} of /etc/letsencrypt/live
chown -R ${UID}:${GID} /etc/letsencrypt/live

echo Finished
apachectl -k start -DFOREGROUND
exec "$@"

