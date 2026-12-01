FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN apk add --no-cache tzdata
ENV TZ=America/Sao_Paulo
COPY --from=build /app/target/*.jar app.jar
EXPOSE 3001
ENV JAVA_OPTS="-Xms128m -Xmx512m -Duser.timezone=America/Sao_Paulo"
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
