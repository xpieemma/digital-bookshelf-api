
# Separation of Concerns

Separation of concerns makes the codebase more maintainable, scalable, and testable.

Models define the data structure and business logic related to the database.

Routes handle HTTP requests and delegate to the appropriate controllers (though here we combined logic in routes for simplicity).

Database connection logic is isolated so it can be reused and easily modified without affecting other parts.
This modular structure also allows multiple developers to work on different parts simultaneously and makes it easier to add new features.

## PUT vs PATCH

PUT is intended to replace an entire resource. The client sends a complete representation of the resource; any missing fields are often set to default or cleared.

PATCH is intended for partial updates; the client sends only the fields that need to be changed.
Our PUT /:id endpoint uses req.body directly and passes it to findByIdAndUpdate. Because we are not requiring all fields and simply updating whatever is sent, it behaves more like a PATCH. To strictly follow REST conventions, we should either use PATCH for partial updates or ensure PUT replaces the whole document. In practice, many APIs use PUT for both full and partial updates for simplicity, but it's worth noting the semantic difference.

## DELETE 

The most common best practice is to respond with 204 No Content and no response body. This indicates that the deletion was successful and there is no additional information to send. Sending the deleted object can be useful if the client needs to confirm what was deleted or undo the action, but it adds unnecessary bandwidth. A simple success message (200 OK with a message) is also acceptable and user-friendly, especially for debugging. However, 204 No Content is the cleanest RESTful approach because the resource no longer exists and there is no representation to return. In our implementation, we returned a 200 with a message, which is fine for learning purposes.