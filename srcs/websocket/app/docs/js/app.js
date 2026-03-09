
    const schema = {
  "asyncapi": "2.6.0",
  "info": {
    "title": "Chat Socket.IO API",
    "version": "1.0.0",
    "description": "WebSocket API for chat communication."
  },
  "servers": {
    "development": {
      "url": "localhost",
      "protocol": "socketio",
      "description": "NGINX WebSocket endpoint"
    }
  },
  "channels": {
    "chat:send": {
      "description": "Client sends a new chat message",
      "subscribe": {
        "summary": "Receive message from client",
        "message": {
          "name": "NewChatMessage",
          "contentType": "application/json",
          "payload": {
            "type": "object",
            "properties": {
              "message": {
                "type": "string",
                "example": "Hello!",
                "x-parser-schema-id": "<anonymous-schema-1>"
              }
            },
            "x-parser-schema-id": "NewChatMessage"
          }
        }
      }
    },
    "chat:message": {
      "description": "Broadcast message to clients",
      "publish": {
        "summary": "Server broadcasts chat message",
        "message": {
          "name": "ChatMessage",
          "contentType": "application/json",
          "payload": {
            "type": "object",
            "properties": {
              "user": {
                "type": "string",
                "example": "john",
                "x-parser-schema-id": "<anonymous-schema-2>"
              },
              "message": {
                "type": "string",
                "example": "Hello everyone!",
                "x-parser-schema-id": "<anonymous-schema-3>"
              },
              "timestamp": {
                "type": "string",
                "format": "date-time",
                "x-parser-schema-id": "<anonymous-schema-4>"
              }
            },
            "x-parser-schema-id": "ChatMessage"
          }
        }
      }
    }
  },
  "components": {
    "messages": {
      "ChatMessage": "$ref:$.channels.chat:message.publish.message",
      "NewChatMessage": "$ref:$.channels.chat:send.subscribe.message"
    },
    "schemas": {
      "ChatMessage": "$ref:$.channels.chat:message.publish.message.payload",
      "NewChatMessage": "$ref:$.channels.chat:send.subscribe.message.payload"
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
  