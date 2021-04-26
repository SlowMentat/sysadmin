# sysadmin

Todo
create sub folders in user-images volume
dont remove volumes otherwise rebuilding images is going to be a pita
if you do end up removing volumes (particularly mysql-data volume), then make sure you do the following:
  re-issue certificates if the certbot-etc volume was removed:  run get ~/sysadmin/get-certificates
  db service should be started without command overide in and with MYSQL_USER_ROOT ENV set to root in docker-compose.yml.  This should use the default entrypoint to properly initialize the database.
  Once that's done add the command override in the docker-compose.yml to our custom set-env-vars.sh, rebuild with docker-compose.
  you may get some noise about a hibernate_sequence not being initialized.  If so run this cmd in a mysql shell: insert into hibernate_sequence (next_val) values (0);
  

  
  
