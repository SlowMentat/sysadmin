# Exit on Error
set -e

OUTPUT_FILE=/secrets/logstash.keystore
#NATIVE_FILE=/usr/share/elasticsearch/config/elasticsearch.keystore
NATIVE_FILE=/usr/share/logstash/config/logstash.keystore

# Create Keystore
printf "========== Creating Logstash Keystore ==========\n"
printf "=====================================================\n"
#yum install openssl -y
set +o history
echo "export LOGSTASH_KEYSTORE_PASS=$(openssl rand -base64 16;)" >> ~/.bash_profile
source ~/.bash_profile
echo "LOGSTASH_KEYSTORE_PASS = $LOGSTASH_KEYSTORE_PASS"
set -o history
logstash-keystore create --path.settings /usr/share/logstash/config

# Setting Bootstrap Password
#echo "Setting bootstrap.password..."
#(echo "$ELASTIC_PASSWORD" | elasticsearch-keystore add -x 'bootstrap.password')
#echo "Elastic password is: $ELASTIC_PASSWORD"

# Set mysql secrets to keystore
echo "Setting mysql user"
(cat "$MYSQL_USER_FILE" | logstash-keystore add 'MYSQL_USER' --stdin --force)
echo "Setting mysql password"
(cat "$MYSQL_PASSWORD_FILE" | logstash-keystore add 'MYSQL_PASSWORD' --stdin --force)
echo "Setting mysql database"
(cat "$MYSQL_DATABASE_FILE" | logstash-keystore add 'MYSQL_DATABASE' --stdin --force)

# Replace current Keystore
if [ -f "$OUTPUT_FILE" ]; then
	echo "Remove old logstash.keystore"
	rm $OUTPUT_FILE
fi

echo "Saving new logstash.keystore"
mv $NATIVE_FILE $OUTPUT_FILE
chmod 0644 $OUTPUT_FILE

printf "======= Keystore setup completed successfully =======\n"
printf "=====================================================\n"
