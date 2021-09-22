# sysadmin

Todo

create sub folders in user-images volume.

WARNING - Dont remove volumes otherwise rebuilding images is going to be a pita.  If you do end up removing volumes (particularly mysql-data volume), then make sure you do the following:
  
  1.  re-issue certificates if the certbot-etc volume was removed:  run get ~/sysadmin/get-certificates
  
  2.  db service should be started without command overide in and with MYSQL_USER_ROOT ENV set to root in docker-compose.yml.  This should use the default entrypoint to properly 
  
      Initialize the database.
  
  1. Once that's done add the command override in the docker-compose.yml to our custom set-env-vars.sh, rebuild with docker-compose.
  
  2. you may get some noise about a hibernate_sequence not being initialized.  If so run this cmd in a mysql shell: insert into hibernate_sequence (next_val) values (0);
  

Things to consider when mucking about
When running the docker-compose-setup.yml to setup the elasticsearch keystore, you will need to manually copy the generated keystore in ./sysadmin/elk/secrets to where your secrets directory is located for the docker-compose.yml

For some reason you need to remove the es_util01 volume, rebuild the elasticsearch container for changes in ./sysadmin/elk/elasticsearch/util/ to propogate over.  I think this might have something to do with named volumes (--no-cach build doesn't work)

RE-ISSUING SSL CERTIFICATES

1.  
  
  
