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

RUN apt install -y gettext-base

RUN mkdir -p keycloak-26.5.2/data/import

COPY ./conf/realm.json /tmp/realm.template.json

EXPOSE 8080

CMD envsubst '${PUBLIC_URL}' < /tmp/realm.template.json > keycloak-26.5.2/data/import/concord-realm.json && \
    keycloak-26.5.2/bin/kc.sh start --import-realm --hostname-strict=false


