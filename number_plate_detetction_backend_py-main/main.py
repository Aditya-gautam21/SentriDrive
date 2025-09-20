# Import the InferencePipeline object
from inference import InferencePipeline
import cv2
import datetime
import os
import socketio
import json
import os
import random
import paho.mqtt.client as mqtt
import random
import time

# Configuration
BROKER = "broker.emqx.io"
PORT = 1883
TOPIC = "city_topic"


# Callback functions
def on_connect(client, userdata, flags, rc):
    print(f"Connected with result code {rc}")


def on_publish(client, userdata, mid):
    print(f"Message published with ID {mid}")


# Create a new client instance
client = mqtt.Client(client_id=f"cross_section_{random.randint(1000, 9999)}")

# Attach callbacks
client.on_connect = on_connect
client.on_publish = on_publish

# Connect to the broker
client.connect(BROKER, PORT, 60)

# Start the loop
client.loop_start()

# Flooding sample data
# try:
#     while True:
#         # Generate random vehicle data
#         # vehicle_number = f'UP{random.randint(10, 99)}{random.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ")}{random.randint(1000, 9999)}'
#         vehicle_number = "UP15BV1570"
#         location = f"*CrossSection_{random.randint(1, 10)}*"
#         # timestamp = int(time.time())
#         timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

#         # Create message
#         message = f"%{vehicle_number}{location}{timestamp}%"

#         # Publish message
#         client.publish(TOPIC, message)
#         print(f"Published: {message}")

#         # Wait before sending the next message
#         time.sleep(random.randint(1, 5))
# except KeyboardInterrupt:
#     print("Stopping...")
#     client.loop_stop()
#     client.disconnect()

# Connect to the Socket.IO server
sio_client = socketio.Client()


# Define a callback function to handle connection events
@sio_client.event
def connect():
    print("Connected to Socket.IO server")


# Define a callback function to handle disconnection events
@sio_client.event
def disconnect():
    print("Disconnected from Socket.IO server")


# Connect to the Socket.IO server (replace with your server address)
sio_client.connect("http://127.0.0.1:65432")

places = [
    # {"location": "ganga nagar", "lat": 29.4727, "lon": 77.7085},
    # {"location": "delhi road", "lat": 29.4601, "lon": 77.7152},
    # {"location": "saket", "lat": 29.4789, "lon": 77.6838},
    # {"location": "jagriti vihar", "lat": 29.4912, "lon": 77.6943},
    # {"location": "shastri nagar", "lat": 29.4532, "lon": 77.7021},
    # {"location": "baghpat road", "lat": 29.4678, "lon": 77.6789},
    {"location": "commissionary chowk", "lat": 29.4701, "lon": 77.7231},
]

random_location = random.choice(places)

def save_detected_license_plates(data):
    """
    Extracts license plate numbers from the input data and saves them into a local file
    with the current date and time for each detection, and emits the data to a socket server.

    Args:
        data (dict): A dictionary containing 'model_predictions' with the list of license plates.

    Returns:
        str: The file path where the data is saved.
    """
    # Extract license plate numbers from the `model_predictions` key
    predictions = data.get("model_predictions", "")

    # Extract lines from the predictions
    lines = predictions.split("\n")

    # Filter lines containing license plate numbers
    license_plates = [
        line.strip("* ").strip() for line in lines if line.startswith("*")
    ]

    if not license_plates:
        raise ValueError("No license plate numbers detected in the input data.")

    # Prepare the log directory and filename
    log_dir = "detected_license_plates"
    os.makedirs(log_dir, exist_ok=True)

    log_file = os.path.join(log_dir, "license_plates_log.txt")

    # Get the current date and time
    current_time = datetime.datetime.now()
    current_date = current_time.strftime("%Y-%m-%d")
    current_time_str = current_time.strftime("%H:%M:%S")

    # Write license plates to the file with timestamps
    with open(log_file, "a") as file:
        for plate in license_plates:
            file.write(f"[{current_time_str}] {plate}\n")

            # Prepare data to emit
            random_place = random.choice(places)
            emit_data = {
                "number": plate,
                "location": random_place["location"],
                "lat": random_place["lat"],
                "lon": random_place["lon"],
                "date": current_date,
                "time": current_time_str,
            }

            message = f"%{emit_data['number']}*{emit_data['location']}*{emit_data['date']} {emit_data['time']}%"
            # Publish message
            client.publish(TOPIC, message)
            print(f"Published: {message}")
            # Emit the JSON data to the server
            sio_client.emit("message", json.dumps(emit_data))

    return log_file


def my_sink(result, video_frame):
    if result.get("output_image"):  # Display an image from the workflow response
        cv2.imshow("Workflow Image", result["output_image"].numpy_image)
        cv2.waitKey(1)

    print(result)
    file_path = save_detected_license_plates(result)
    print(f"License plates saved in: {file_path}")


# initialize a pipeline object
pipeline = InferencePipeline.init_with_workflow(
    api_key="oGli5GBbUiIULieh6r2T",
    workspace_name="clgproject-1qs2b",
    workflow_id="vehicle-tracking-system",
    video_reference="./videos/number_plate_video.mp4",  # Path to video, device id (int, usually 0 for built in webcams), or RTSP stream url
    max_fps=30,
    on_prediction=my_sink,
)

pipeline.start()  # start the pipeline
pipeline.join()  # wait for the pipeline thread to finish
