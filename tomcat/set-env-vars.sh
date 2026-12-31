#!/bin/sh
set -e

# Generate the token signing key once and keep it, so that logins survive a restart.
if [ -z "$JWT_SECRET" ]; then
	secret_file=/var/lib/oxi/jwt_secret
	if [ ! -s "$secret_file" ]; then
		mkdir -p "$(dirname "$secret_file")"
		(umask 077; head -c 48 /dev/urandom | base64 | tr -d '\n' > "$secret_file")
	fi
	JWT_SECRET=$(cat "$secret_file")
	export JWT_SECRET
fi

mkdir -p /usr/images/original /usr/images/large /usr/images/medium /usr/images/small /usr/images/thumbnail

exec catalina.sh run
