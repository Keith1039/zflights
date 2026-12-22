#!/usr/bin/bash

docker compose down

docker compose up --build -d

playwright test

