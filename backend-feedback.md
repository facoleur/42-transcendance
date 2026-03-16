### `/api/users/{id}/addFriend`: add friend from username, not ID 
We dont want the frontend to fetch the whole list of users to match the username to the correct user to get its id.

### `api/servers`: should only returns servers the user has access to

### `api/servers/{serverId}`: should not return a 200 if user does not have access or has been kicked/banned
 
### `api/servers/member`: should return 403 or 401 if the user is not a member of the server

### `api/requests`: should return the friends objects, at least: username

### add `blockUser` endpoint

### `api/users/me/friends/{friendId}` returns a 500 in all cases

### server api should have an endpoint to know if user is admin of a server or not

