#!/usr/bin/python3

import aliLink,mqttd
import time,json
import serial
from datetime import datetime
import logging,configparser

logging.basicConfig(filename='water_log.log',encoding='utf-8',level =logging.INFO)
config = configparser.ConfigParser()
config.read('/home/miao/Desktop/code/water.ini')

# 三元素（iot后台获取）
ProductKey = 'k0qglC8l9pu'
DeviceName = 'jiaomao_test_pi'
DeviceSecret = "45f2470e9651d5ede3e0c5d9edd6e62d"
# topic'  # 上报消息到云
POST = '/sys/k0qglC8l9pu/jiaomao_test_pi/thing/event/property/post'
POST_REPLY = '/sys/k0qglC8l9pu/jiaomao_test_pi/thing/event/property/post_reply'  
SET = '/sys/k0qglC8l9pu/jiaomao_test_pi/thing/service/property/set'  # 订阅云端指令
POST2= '/k0qglC8l9pu/jiaomao_test_pi/user/JiaoMao_pi_to_wx'

#Serial
ser = serial.Serial('/dev/ttyUSB0',9600,timeout =1)
interval=config['water']['interval'] # default every 24h
duration = config['water']['duration'] # default 30 seconds
last_water = config['water']['last_water'] 

# 消息回调（云端下发消息的回调函数）
def on_message(client, userdata, msg):
    try:
        Msg = json.loads(msg.payload)
        print("Original:",Msg)
        switch = Msg['params'].get('LED_PWR')
        global interval
        global duration
        interval_i = Msg['params'].get('interval')
        duration_i = Msg['params'].get('duration')
        
        if switch == 1:
            ser.write('o'.encode())
        elif switch == 0:
            ser.write('c'.encode())
        if interval_i != None and int(interval_i)>0:
            interval = interval_i
            msg_i = 'i'+str(interval)
            ser.write(msg_i.encode())
        if duration_i!=None and int(duration_i)>0:
            duration = duration_i
            msg_i = 'd'+str(duration)
            ser.write(msg_i.encode())
            
        #rpi.powerLed(switch)
    except Exception as e:
        print(e)
    print(msg.payload)  # 开关值

#连接回调（与阿里云建立链接后的回调函数）
def on_connect(client, userdata, flags, rc):
    pass



# 链接信息
Server,ClientId,userNmae,Password = aliLink.linkiot(DeviceName,ProductKey,DeviceSecret)

# mqtt链接
mqtt = mqttd.MQTT(Server,ClientId,userNmae,Password)
mqtt.subscribe(SET) # 订阅服务器下发消息topic
mqtt.begin(on_message,on_connect)

i=1

# 信息获取上报，每10秒钟上报一次系统参数
try:
    while True:
 
        time.sleep(5)
        i+=1
        updateMsn={'Last_Water':last_water,
                   'interval':interval,
                   'duration':duration
                   }
        if ser.in_waiting:
            r = ser.read_until().decode('utf-8')
            print('read:',r,time.time())
            last_water = str(int(time.time()*1000))
            logging.info(datetime.now())
        config['water']=updateMsn
        with open('water.ini','w') as configFile:
            config.write(configFile)
        # 构建与云端模型一致的消息结构

        JsonUpdataMsn = aliLink.Alink(updateMsn)
        print(JsonUpdataMsn)

        mqtt.push(POST2,JsonUpdataMsn) # 定时向阿里云IOT推送我们构建好的Alink协议数据
except KeyboardInterrupt:
    ser.close()
    print("serial closed")