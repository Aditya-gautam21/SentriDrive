import socketio
import eventlet

# Create a new Socket.IO server with CORS allowed from React app
sio = socketio.Server(cors_allowed_origins="*")

# Create a WSGI app
app = socketio.WSGIApp(sio)

# Event handler when a client connects
@sio.event
def connect(sid, environ):
    print(f"Client connected: {sid}")

# Event handler when a client disconnects
@sio.event
def disconnect(sid):
    print(f"Client disconnected: {sid}")

# Event handler for custom messages from the client
@sio.event
def message(sid, data):
    print(f"Message from {sid}: {data}")
    sio.send(sid, f"Echo: {data}")  # Send the message back to the client
    # Emit the received message to all connected clients
    sio.emit('license_plate_data', f"{data}")  # 'broadcast' is the event name

# Start the server
if __name__ == "__main__":
    print("Socket.IO server starting...")
    eventlet.wsgi.server(eventlet.listen(('127.0.0.1', 65432)), app)
