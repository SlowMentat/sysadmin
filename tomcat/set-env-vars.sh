#!/bin/sh

# Set Environemnt Variables

echo Setting Environment Variables
export MYSQL_USER=$(cat $MYSQL_USER_FILE)
export MYSQL_PASSWORD=$(cat $MYSQL_PASSWORD_FILE)
export MYSQL_DB=$(cat $MYSQL_DB_FILE)
echo MYSQL_USER=$MYSQL_USER
echo MYSQL_PASSWORD=$MYSQL_PASSWORD
echo MYSQL_DB=$MYSQL_DB
# Launch Tomcat
echo Launching Tomcat
catalina.sh run

# Keep container open
echo Finished
#exec "$@"
#while true; do sleep 1; done;

