#FROM openjdk:8-jdk-alpine
FROM tomcat:8.5.65-jdk8-corretto

#COPY --from=build /home/gradle/src/build/libs/*.war /user/local/tomcat/webapps/spring-boot-application.war
COPY server.xml /usr/local/tomcat/conf/
COPY spring-boot-application.war /usr/local/tomcat/webapps/spring-boot-application.war
COPY set-env-vars.sh /usr/local/tomcat/bin/
EXPOSE 8009 
RUN yum -y install shadow-utils
RUN useradd ${UID}
RUN chown -R ${UID}:${GID} /usr/local/tomcat

#ENTRYPOINT [""]
CMD ["set-env-vars.sh"]
#SHELL ["/bin/bash", "-c", "source set-env-vars.sh"]

