#!/usr/bin/bash

docker compose down

docker compose up --build -d

#npx playwright test --ui
playwright test

#npx playwright test _loggedin.settings --workers=1 --reporter=list