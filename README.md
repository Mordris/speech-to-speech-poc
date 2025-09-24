# Real-time Speech-to-Speech Translation PoC

A proof-of-concept web application for real-time, multi-language speech-to-speech translation using Google Cloud AI services, containerized with Docker.

This application captures audio from a user's microphone, streams it to a backend server, transcribes the speech to text, translates it to a target language, and synthesizes the translated text back into speech, which is then played in the browser.

## Core Technologies

- **Backend:** Node.js, Express, Socket.IO
- **Google Cloud APIs:**
  - Cloud Speech-to-Text (STT)
  - Cloud Translation
  - Cloud Text-to-Speech (TTS)
- **Frontend:** HTML, CSS, JavaScript (with Socket.IO client)
- **Containerization:** Docker, Docker Compose

## Project Structure

```
.
├── backend/
│   ├── services/
│   │   ├── googleCloudService.js
│   │   └── sessionManager.js
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   └── socketHandler.js
├── frontend/
│   ├── index.html
│   └── script.js
├── secrets/
│   └── google-credentials.json  (This file is ignored by .gitignore)
├── .gitignore
└── docker-compose.yml
```

## Prerequisites

- [Docker](https://www.docker.com/get-started) and [Docker Compose](https://docs.docker.com/compose/install/) installed.
- A Google Cloud Platform (GCP) project.
- `gcloud` CLI (optional, but helpful for managing projects).

## Setup and Configuration

**1. Clone the Repository**

```bash
git clone <your-repository-url>
cd <repository-name>
```

**2. Google Cloud Setup (CRITICAL)**

a. **Create a GCP Project:** If you don't have one, create one in the [Google Cloud Console](https://console.cloud.google.com/).

b. **Enable APIs:** In your GCP project, enable the following three APIs: - `Cloud Speech-to-Text API` - `Cloud Translation API` - `Cloud Text-to-Speech API`

c. **Create a Service Account:** - Navigate to `IAM & Admin` > `Service Accounts`. - Click `+ CREATE SERVICE ACCOUNT`. - Give it a name (e.g., `speech-poc-runner`) and grant it the `Editor` role for simplicity in this PoC. - Click `Done`.

d. **Download JSON Key:** - Find the service account you just created, click the three dots under "Actions", and select "Manage keys". - Click `ADD KEY` > `Create new key`. - Select **JSON** and click `CREATE`. A JSON file will be downloaded.

e. **Place the Key:** - Create a directory named `secrets` in the root of this project. - Move the downloaded JSON key file into this `secrets` directory. - **Rename the key file to `google-credentials.json`**. - The `.gitignore` file is already configured to ignore this directory, ensuring your key is kept private.

## Running the Application

**1. Build and Run the Docker Containers**
From the root of the project directory, run:

```bash
docker compose up --build
```

This command will build the Node.js backend image, install dependencies, and start the server, which will listen on port `3000`.

**2. Serve the Frontend**
The frontend is a simple set of static files. For security reasons, browsers require microphone access to be granted on a page served by a web server. The easiest way to do this locally is with Python's built-in server.

Open a **new terminal window**, navigate to the `frontend` directory, and run:

```bash
cd frontend
python3 -m http.server 8000
```

**3. Open the Application**
Open your web browser and navigate to:
[http://localhost:8000](http://localhost:8000)

Your browser will ask for permission to use your microphone. You must **Allow** it for the app to work.

## How to Use

1.  Select the language you will be speaking from the "I am speaking" dropdown.
2.  Select the language you want to hear the translation in from the "Translate to" dropdown.
3.  Click "Record" and begin speaking.
4.  You will see a live transcription of your speech.
5.  Either pause for a moment or click "Stop". The application will then:
    - Display the final translated text.
    - Play the audio of the translated text.

## Stopping the Application

1.  To stop the frontend server, go to its terminal and press `Ctrl+C`.
2.  To stop the backend Docker container, go to its terminal and press `Ctrl+C`.
3.  To remove the containers and network, run: `docker compose down`.
