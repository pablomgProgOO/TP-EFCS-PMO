#pragma once

#include <Arduino.h>
#include <ESP32Servo.h>

const int SERVO_PIN = 13;

void setupServo();
void setServoPosition(int position);
void closeServo();   // 180° : coffre verrouillé
void openServo();    // 0° : coffre ouvert
