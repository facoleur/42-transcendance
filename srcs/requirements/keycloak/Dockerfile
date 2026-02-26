FROM debian:trixie
RUN apt update && \
    apt install -y \ 
        wget \
        unzip \
        curl \
        jq \
        openjdk-21-jdk

RUN wget https://github.com/keycloak/keycloak/releases/download/26.5.2/keycloak-26.5.2.zip && \
    unzip keycloak-26.5.2.zip && \
    rm keycloak-26.5.2.zip

RUN mkdir -p keycloak-26.5.2/data/import

COPY ./conf/realm.json keycloak-26.5.2/data/import/

EXPOSE 8080


# start in prod not 'start-dev'
CMD ["keycloak-26.5.2/bin/kc.sh", "start-dev", "--import-realm"] 


