# "oxi" is the backend repository, passed in as an additional build context by docker-compose.yml
FROM gradle:7.6-jdk8 AS build
WORKDIR /build
COPY --from=oxi build.gradle settings.gradle ./
RUN gradle --no-daemon --console=plain dependencies > /dev/null
COPY --from=oxi main ./main
RUN gradle --no-daemon --console=plain war

FROM tomcat:9.0-jdk8-temurin
COPY server.xml /usr/local/tomcat/conf/
COPY set-env-vars.sh /usr/local/tomcat/bin/
RUN chmod +x /usr/local/tomcat/bin/set-env-vars.sh
COPY --from=build /build/build/libs/spring-boot-application.war /usr/local/tomcat/webapps/
EXPOSE 8080
CMD ["set-env-vars.sh"]
