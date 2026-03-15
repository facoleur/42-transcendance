
    const schema = {
  "asyncapi": "3.1.0",
  "info": {
    "title": "Concord Socket.IO API",
    "version": "1.0.0",
    "description": "WebSocket API for chat communication."
  },
  "servers": {
    "development": {
      "host": "localhost",
      "protocol": "socket.io",
      "description": "NGINX WebSocket endpoint"
    }
  },
  "channels": {
    "messageCreated": {
      "address": "message:created",
      "messages": {
        "messageCreated": {
          "payload": {
            "type": "object",
            "properties": {
              "channelId": {
                "type": "integer",
                "x-parser-schema-id": "<anonymous-schema-1>"
              },
              "userId": {
                "type": "string",
                "x-parser-schema-id": "<anonymous-schema-2>"
              },
              "text": {
                "type": "string",
                "x-parser-schema-id": "<anonymous-schema-3>"
              },
              "createdAt": {
                "type": "string",
                "format": "date-time",
                "x-parser-schema-id": "<anonymous-schema-4>"
              }
            },
            "x-parser-schema-id": "messageCreated"
          },
          "x-parser-unique-object-id": "messageCreated",
          "x-parser-message-name": "messageCreated"
        }
      },
      "x-parser-unique-object-id": "messageCreated"
    }
  },
  "operations": {
    "onMessageCreated": {
      "action": "receive",
      "channel": "$ref:$.channels.messageCreated",
      "x-parser-unique-object-id": "onMessageCreated"
    }
  },
  "components": {
    "messages": {
      "messageCreated": "$ref:$.channels.messageCreated.messages.messageCreated"
    },
    "schemas": {
      "messageCreated": "$ref:$.channels.messageCreated.messages.messageCreated.payload"
    }
  },
  "x-parser-spec-parsed": true,
  "x-parser-api-version": 3,
  "x-parser-spec-stringified": true
};
    const config = {"show":{"sidebar":true},"sidebar":{"showOperations":"byDefault"}};
    const appRoot = document.getElementById('root');
    AsyncApiStandalone.render(
        { schema, config, }, appRoot
    );
  