#FROM openjdk:8-jdk-alpine
FROM tomcat:8.5.64-jdk8-corretto
RUN mkdir /app
COPY --from=build /home/gradle/src/build/libs/*.war /user/local/tomcat/webapps/spring-boot-application.war
#VOLUME /user/local/tomcat/webapps
##COPY /libOutput/*.war /user/local/tomcat/webapps/spring-boot-application.war
RUN ls -la /user/local/tomcat/webapps
EXPOSE 8009 
CMD ["catalina.sh", "run"]

