---
title: Hydroponics Capstone Project
slug: hydroponics
slot: 2
period: Winter 2026
summary: A smart hydroponics system that tracks, waters and secures the plant within, integrated with a dedicated phone application for status updates and commands
background: The Capstone project for the John Abbott College Computer Science program
role: I developed the tracking subsystem in a three-person team with Gregory Guzman and Vladyslav Ponomarchuk. the subsystem included a GPS, 3-axis accelerometer and external temperature and humidity sensors for tracking
technologies:
  [
    Python,
    FastAPI,
    reTerminal,
    Azure IoT Hub,
    Azure Functions,
    Azure Web PubSub,
    React Native,
    Expo,
    TypeScript,
  ]
repository: https://github.com/RuntyB7/Capstone-LVG-Connected-Objects
# demo: https://findhometown.ca/
media:
  - src: /assets/images/Hydroponics/Capstone_graph.png
    alt: A graph demonstrating the project's architecture
    caption: Telemetry data flows to the app through Azure services, dynamically updating information
---

## Development overview

### What was built

- Integration with a compact GPS, giving accurate coordinates data
- Dedicated 3-axis accelerometer to detect the container's tilt
- External humidity and temperature sensors to track environment changes
- Remote data telemetry transmission through Azure services

### Technical features

- controllers organized with FastAPI written in Python on a Raspberry Pi reTerminal
- Dedicated cloud infrastructure with Azure IoT Hub, Functions and Web PubSub
- phone application built in React Native and Expo with one designated tab for each subsystem
