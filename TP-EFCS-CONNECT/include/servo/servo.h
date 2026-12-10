#pragma once

#include <Arduino.h>
#include <ESP32Servo.h>

const int SERVO_PIN = 13;

const int SERVO_OPEN_ANGLE = 0;      // coffre ouvert
const int SERVO_CLOSED_ANGLE = 180;  // coffre verrouillé

void setupServo();
void openServo();
void closeServo();
