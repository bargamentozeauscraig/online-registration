# Online Registration System

A web app where students create an account, submit a registration and check its status.

## Features
Create account, log in, forgot password, dashboard, registration form, information, status, settings, log out.

## Technologies
HTML, CSS, JavaScript, Nginx, Docker

## Run with Docker
    docker build -t my-application .
    docker run -d -p 8080:80 --name my-container my-application

Open http://localhost:8080 (or http://SERVER-IP:8080 on a server).

## Note
This is a class demo. Data is saved in each browser's localStorage, so accounts are not shared between devices. Do not use real passwords.
