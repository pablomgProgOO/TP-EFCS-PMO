#include "servo/servo.h"

static Servo servo;

void setupServo() {
    servo.attach(SERVO_PIN);
    openServo();
}

void setServoPosition(int position) {
    if (position < 0) {
        position = 0;
    } else if (position > 180) {
        position = 180;
    }
    servo.write(position);
}

void closeServo() {
    setServoPosition(180);
}

void openServo() {
    setServoPosition(0);
}
