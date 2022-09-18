FROM node:16.4
WORKDIR /app
#COPY package.json .
#RUN npm install --production --legacy-peer-deps
COPY . ./
COPY ./set-secret-envars.sh /
#RUN npm run build
EXPOSE 3000
ENTRYPOINT exec ./set-secret-envars.sh
#EXPOSE 80 443
#FROM nginx:latest
#WORKDIR /usr/share/nginx
#RUN cp ./ ./html
