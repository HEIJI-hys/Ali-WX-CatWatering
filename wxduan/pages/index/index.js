import mqtt from'../../utils/mqtt.js';

const aliyunOpt = require('../../utils/aliyun/aliyun_connect.js');

let that = null;
Page({
    data:{
      client:null,//记录重连的次数
      reconnectCounts:0,//MQTT连接的配置
      options:{
        protocolVersion: 4, //MQTT连接协议版本
        clean: false,
        reconnectPeriod: 1000, //1000毫秒，两次重新连接之间的间隔
        connectTimeout: 30 * 1000, //1000毫秒，两次重新连接之间的间隔
        resubscribe: true, //如果连接断开并重新连接，则会再次自动订阅已订阅的主题（默认true）
        clientId: '',
        password: '',
        username: '',
      },

      aliyunInfo: {
        productKey: 'k0qglC8l9pu', //阿里云连接的三元组 ，请自己替代为自己的产品信息!!
        deviceName: 'jiaomao_test_wx', //阿里云连接的三元组 ，请自己替代为自己的产品信息!!
        deviceSecret: '088f8e079443a8452c84c268d8fab9b9', //阿里云连接的三元组 ，请自己替代为自己的产品信息!!
        regionId: 'cn-shanghai', //阿里云连接的三元组 ，请自己替代为自己的产品信息!!
        pubTopic: '/k0qglC8l9pu/jiaomao_test_wx/user/JiaoMao', //发布消息的主题
        subTopic: '/sys/k0qglC8l9pu/jiaomao_test_wx/thing/service/property/set', //订阅消息的主题
      },
      btn_disable : false,
    },
    getTime:pt=>{ 
      var time = pt;          //将秒数转换为毫秒
      var timeDate = new Date(time);  //将毫秒数转化为真实时间
      console.log(timeDate);
    
      var yy = timeDate.getFullYear();	//年份
      
      var m = timeDate.getMonth()+1;	    //月份
      var mm = "";
      if(m<10){ mm="0"+m; }else{ mm=m; }  
      
      var d = timeDate.getDate();         //日期
      var dd = "";
      if(d<10){ dd="0"+d; }else{ dd=d; }
    
    var h = timeDate.getHours();        //时
    var hh = "";
    if(h<10){ hh="0"+h; }else{ hh=h; }
    
    var mi = timeDate.getMinutes();     //分
    var mmi = "";
    if(mi<10){ mmi="0"+mi; }else{ mmi=mi; }
    
    var s = timeDate.getSeconds();      //秒
    var ss = "";
    if(s<10){ ss="0"+s; }else{ ss=s; }
    
      var date = yy+"-"+mm+"-"+dd+" "+hh+":"+mmi+":"+ss;
      return date;
    },
onLoad:function(){
  that = this;
      let clientOpt = aliyunOpt.getAliyunIotMqttClient({
        productKey: that.data.aliyunInfo.productKey,
        deviceName: that.data.aliyunInfo.deviceName,
        deviceSecret: that.data.aliyunInfo.deviceSecret,
        regionId: that.data.aliyunInfo.regionId,
        port: that.data.aliyunInfo.port,
      });
      console.log("get data:" + JSON.stringify(clientOpt));
      let host = 'wxs://' + clientOpt.host;
      console.log("get data:" + JSON.stringify(clientOpt));
      this.setData({
        'options.clientId': clientOpt.clientId,
        'options.password': clientOpt.password,
        'options.username': clientOpt.username,
      })
      console.log("this.data.options host:" + host);
      console.log("this.data.options data:" + JSON.stringify(this.data.options));

      this.data.client = mqtt.connect(host, this.data.options);
      this.data.client.on('connect', function (_connack) {
        wx.showToast({
          title: '连接成功'
        })
      })

      that.data.client.on("message", function (topic, payload) {
        console.log(" 收到 topic:" + topic + " , payload :" + payload)
        // wx.showModal({
        //   content: " 收到topic:[" + topic + "], payload :[" + payload + "]",
        //   showCancel: false,
        // });
        
        let json_payload = JSON.parse(payload)
        // console.log(json_payload.params.interval)
        var posttime = json_payload.params.Last_Water;
        // console.log(posttime)
        var realtime = that.getTime(Number(posttime));
        // console.log(realtime);
        that.setData({
          sync_interval:json_payload.params.interval,
          sync_last_water:realtime,
          sync_duration:json_payload.params.duration,
        })
      })
      //服务器连接异常的回调
      that.data.client.on("error", function (error) {
        console.log(" 服务器 error 的回调" + error)
        that.setData({
          callback_msg:" 服务器 error 的回调" + error,
        })
      })
      //服务器重连连接异常的回调
      that.data.client.on("reconnect", function () {
        console.log(" 服务器 reconnect的回调")

      })
      //服务器连接异常的回调
      that.data.client.on("offline", function (_errr) {
        console.log(" 服务器offline的回调")
      })


    },

  changeInterval(){
    let ii = that.data.interval;
    if (ii > 0 && ii < 500){
    // console.log(ii);
    that.sendCommond('interval',ii);
    wx.showLoading({
      title: '加载中',
    })
    
    setTimeout(function () {
      wx.hideLoading()
    }, 4000)
    } else {
      wx.showToast({
        title: '必须为>0，<500的整数',
        icon:'error',
      })
    };

  },

  changeDuration(){
    let dd = that.data.duration;
    if (dd > 0 && dd < 5000){
    that.sendCommond('duration',dd);
    wx.showLoading({
      title: '加载中',
    })
    
    setTimeout(function () {
      wx.hideLoading()
    }, 4000)
    } else {
      wx.showToast({
        title: '必须为>0，<5000的整数',
        icon:'error',
      })
    };
   
  },
  onClickOpen() {
    that.sendCommond('LED_PWR', 1);
  },
  onClickOff() {
    that.sendCommond('LED_PWR', 0);
  },
  sendCommond(keywd, data) {
    let sendData = null;
    if (keywd == "LED_PWR"){
      sendData = {
        'params':{
          "LED_PWR":data
        }
      }
    } else if (keywd == "interval"){
      sendData={
        'params':{
          "interval":data
        }
      }
    } else if (keywd == 'duration'){
      sendData = {
        'params':{
          "duration":data
        }
      }
    }
    
    console.log(sendData);

    
//此函数是订阅的函数，因为放在访问服务器的函数后面没法成功订阅topic，因此把他放在这个确保订阅topic的时候已成功连接服务器
//订阅消息函数，订阅一次即可 如果云端没有订阅的话，需要取消注释，等待成功连接服务器之后，在随便点击（开灯）或（关灯）就可以订阅函数
    //  this.data.client.subscribe(this.data.aliyunInfo.subTopic,function(err){
    //   if(!err){
    //     console.log("订阅成功");
    //   };
    //   wx.showModal({
    //     content: "订阅成功",
    //     showCancel: false,
    //   })
    // })  

    if (this.data.client && this.data.client.connected) {
      this.data.client.publish(this.data.aliyunInfo.pubTopic, JSON.stringify(sendData));

    } else {
      wx.showToast({
        title: '请先连接服务器',
        icon: 'none',
        duration: 2000
      })
    }
  }

})
  
    

