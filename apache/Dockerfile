# "frontend" is the oxi-frontend repository, passed in as an additional build context by docker-compose.yml
FROM node:16-bullseye AS build
WORKDIR /build
COPY --from=frontend package.json package-lock.json ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund
COPY --from=frontend webpack.config.js index.template.ejs ./
COPY --from=frontend public ./public
COPY --from=frontend src ./src
RUN npm run build
RUN mkdir -p dist/legal && \
    cp -r shop/. public/. dist/ && \
    cp src/Components/Presentations/privacy-policy.* src/Components/Presentations/terms-and-conditions.html dist/legal/

FROM httpd:2.4
COPY conf/local.conf /usr/local/apache2/conf/extra/local.conf
RUN echo "Include conf/extra/local.conf" >> /usr/local/apache2/conf/httpd.conf
COPY --from=build /build/dist /var/www/site.com/dist
RUN httpd -t
EXPOSE 80
