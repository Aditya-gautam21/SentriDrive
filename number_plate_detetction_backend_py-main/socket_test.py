import socket

host = '127.0.0.1'
port = 65432

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as client_socket:
    client_socket.connect((host, port))
    client_socket.sendall(b"Hello, dgdfgdfgdyoyoyoyoyoyo!")
    response = client_socket.recv(1024)
    print(f"Server says: {response.decode('utf-8')}")
