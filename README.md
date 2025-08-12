# Helpful Notes Working with Containers

Todo: Create sub folders in user-images volume.

**WARNING** - Dont remove volumes otherwise rebuilding images is going to be a PITA. If you do end up removing volumes, particularly mysql-data volume, use the following workaround:
  
  1.  Re-issue certificates if the certbot-etc volume was removed:  `run get ~/sysadmin/get-certificates`
  
  2.  Start db service without command override and with MYSQL_USER_ROOT ENV set to root in docker-compose.yml.  This should use the default entrypoint to properly 
      Initialize the database.
  
  3. Then add the command override from the docker-compose.yml to the custom set-env-vars.sh, and rebuild via docker-compose.
  
  4. You may hit some issue regarding hibernate_sequence not being initialized. If so run this cmd in a mysql shell: `insert into hibernate_sequence (next_val) values (0);`
  

## Things to consider
When running docker-compose-setup.yml to setup the elasticsearch keystore, manually copy the generated keystore in ./sysadmin/elk/secrets to the location of the secrets directory for the docker-compose.yml.
If for some reason you need to remove es_util01 volume, rebuild the elasticsearch container for changes in ./sysadmin/elk/elasticsearch/util/ to propogate over.  I think this might have something to do with named volumes (--no-cach build doesn't work).
