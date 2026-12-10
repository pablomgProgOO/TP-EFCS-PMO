#include "servo/servo.h"

static Servo servo;

void setupServo() {
    servo.attach(SERVO_PIN);
    openServo();   // au démarrage, le coffre est ouvert
}

void openServo() {
    servo.write(SERVO_OPEN_ANGLE);
}

void closeServo() {
    servo.write(SERVO_CLOSED_ANGLE);
}
