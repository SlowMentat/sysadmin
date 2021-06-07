#!/bin/sh

# Set Environemnt Variables

echo Setting Environment Variables for mysql container
export MYSQL_USER=$(cat $MYSQL_USER_FILE)
export MYSQL_PASSWORD=$(cat $MYSQL_PASSWORD_FILE)
export MYSQL_DATABASE=$(cat $MYSQL_DATABASE_FILE)

#echo MYSQL_USER=$MYSQL_USER
#echo MYSQL_PASSWORD=$MYSQL_PASSWORD
#echo MYSQL_DATABASE=$MYSQL_DATABASE

# Launch MySQL
#echo Launching MySQL daemon
#mysqld --user=root

# Keep container open
#echo Finished
#exec "$@"
#while true; do sleep 1; done;
