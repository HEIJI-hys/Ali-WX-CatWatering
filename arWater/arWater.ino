//unsigned long previousMillis = 0;
//long interval =5000;
//int ledState = LOW;

#define relayPlant 11

int WATERING_TIME = 30;
long PLANT_INTERVAL = 86400; //86400s = 24h
unsigned long previousTime_plant;
int plantState = LOW;

void setup() {
  // put your setup code here, to run once:
  Serial.begin(9600);
//  pinMode(LED_BUILTIN, OUTPUT);
  pinMode(relayPlant,OUTPUT);
}

void loop() {
//  unsigned long currentMillis = millis();
  unsigned long seconds = millis()/1000;
  char ser_read;

  if (seconds < previousTime_plant){
    previousTime_plant = 0;
  }

  if ((plantState == LOW) && (seconds !=0) && (seconds % PLANT_INTERVAL ==0)){
    previousTime_plant = seconds;
    plantState = HIGH;
    digitalWrite(relayPlant,plantState);
    Serial.write('w');
  }

  if ((plantState == HIGH) && (seconds - previousTime_plant > WATERING_TIME)){
    plantState = LOW;
    digitalWrite(relayPlant,plantState);
    Serial.write('n');
  }
  
//  if (currentMillis - previousMillis >= interval) {
//      previousMillis = currentMillis;
//      if (ledState == LOW) {
//        ledState = HIGH;
//      } else {
//        ledState = LOW;
//      }
//    Serial.write('w');
//    // set the LED with the ledState of the variable:
//    digitalWrite(LED_BUILTIN, ledState);
//  }
  
  if (Serial.available()>0){
    delay(50);
    ser_read = Serial.read();

    switch(ser_read){
      case 'o':
      digitalWrite(relayPlant, HIGH);
      break;

      case 'c':
      digitalWrite(relayPlant, LOW);
      break;

      case 'i':
      long interval_i;
      interval_i = Serial.parseInt();
      if (interval_i > 0){
        PLANT_INTERVAL = (long) interval_i*3600;
      }
      break;

      case 'd':
      int duration_i;
      duration_i = Serial.parseInt();
      if (duration_i > 0){
        WATERING_TIME = duration_i;
      }
      break;

      case 'q':
      Serial.print("interval:  ");
      Serial.print(PLANT_INTERVAL);
      Serial.print("  duration:  ");
      Serial.println(WATERING_TIME);
      break;
    }
  }
}
