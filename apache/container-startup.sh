#!/bin/sh

# Create symbolic links
echo Creating symbolic links
# Create symbolic links to images directory
ln -s /usr/images /var/www/site.com/dist
# Create symbolic links for verification URI's
ln -s /var/www/site.com/dist/shop /var/www/site.com/dist/verification/user
ln -s /var/www/site.com/dist/retailer /var/www/site.com/dist/verification/retailer
# Creat symbolic links for updatPassword URI's
ln -s /var/www/site.com/dist/shop /var/www/site.com/dist/updatePassword/user
ln -s /var/www/site.com/dist/retailer /var/www/site.com/dist/updatePassword/retailer
echo Changing user:group permissions to ${UID}:${GID} of /etc/letsencrypt/live
chown -R ${UID}:${GID} /etc/letsencrypt/live

echo Finished
apachectl -k start -DFOREGROUND
exec "$@"

