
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
          "name": "messageCreated",
          "title": "Message Created Event",
          "summary": "Sent when a message is created",
          "payload": {
            "type": "object",
            "properties": {
              "channelId": {
                "type": "string",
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
          "x-parser-unique-object-id": "messageCreated"
        }
      },
      "x-parser-unique-object-id": "messageCreated"
    },
    "serverJoined": {
      "address": "server:joined",
      "messages": {
        "serverJoined": {
          "name": "serverJoined",
          "title": "User joins a server",
          "summary": "Sent when a user joins a server",
          "payload": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "x-parser-schema-id": "<anonymous-schema-5>"
              },
              "name": {
                "type": "string",
                "x-parser-schema-id": "<anonymous-schema-6>"
              },
              "userId": {
                "type": "string",
                "x-parser-schema-id": "<anonymous-schema-7>"
              }
            },
            "x-parser-schema-id": "serverJoined"
          },
          "x-parser-unique-object-id": "serverJoined"
        }
      },
      "x-parser-unique-object-id": "serverJoined"
    }
  },
  "operations": {
    "onMessageCreated": {
      "action": "receive",
      "title": "Message created",
      "summary": "Fired when a new message is posted in a channel",
      "description": "Sent to all users subscribed to the channel room.\nThe event contains the message content and metadata.\n",
      "channel": "$ref:$.channels.messageCreated",
      "tags": [
        {
          "name": "messages"
        }
      ],
      "x-parser-unique-object-id": "onMessageCreated"
    },
    "onServerJoined": {
      "action": "receive",
      "title": "User joined server",
      "summary": "Fired when a user joins a server",
      "description": "Broadcast to all users connected to the server room.\n",
      "channel": "$ref:$.channels.serverJoined",
      "tags": [
        {
          "name": "servers"
        }
      ],
      "x-parser-unique-object-id": "onServerJoined"
    }
  },
  "components": {
    "messages": {
      "messageCreated": "$ref:$.channels.messageCreated.messages.messageCreated",
      "serverJoined": "$ref:$.channels.serverJoined.messages.serverJoined"
    },
    "schemas": {
      "messageCreated": "$ref:$.channels.messageCreated.messages.messageCreated.payload",
      "serverJoined": "$ref:$.channels.serverJoined.messages.serverJoined.payload"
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
  