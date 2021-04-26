#!/bin/sh

# Create symbolic links
echo Creating symbolic links
ln -s /usr/images /var/www/site.com/dist

echo Finished
apachectl -k start -DFOREGROUND
exec "$@"

