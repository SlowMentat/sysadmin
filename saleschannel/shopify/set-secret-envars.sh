#!/bin/sh


echo Setting Environment Variables for saleschannel node container
export MYSQL_USER=$(cat $MYSQL_USER_FILE)
export MYSQL_PASSWORD=$(cat $MYSQL_PASSWORD_FILE)
export MYSQL_DATABASE=$(cat $MYSQL_DATABASE_FILE)

export SHOPIFY_API_KEY=$(cat $SHOPIFY_API_KEY_FILE)
export SHOPIFY_API_SECRET_KEY=$(cat $SHOPIFY_SECRET_KEY_FILE)
export FITSCENE_REFRESH_KEY=$(cat $FITSCENE_REFRESH_KEY_FILE)
export FITSCENE_SECRET_KEY=$(cat $FITSCENE_SECRET_KEY_FILE)

echo running: npm install
npm install
echo running: npm run dev
npm run dev

