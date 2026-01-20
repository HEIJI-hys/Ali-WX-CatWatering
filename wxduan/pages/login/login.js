// pages/login/login.js
Page({
  /**
   * 页面的初始数据
   */
  data:{
    code:"0",
    location:[],
    imageUrl: "https://profile-avatar.csdnimg.cn/default.jpg!0",
    userName:"",
    userPass:"",
  },
 
  /* 登录校验操作 */
  login: function () {
    if (this.data.userName === "jiaomao" && this.data.userPass === "qinmao") {
      wx.navigateTo({
        url: '/pages/index/index',
        success: function(res) {
          console.log('router1 success');
        },
        fail: function(res) {
          console.log('router1 fail');
          console.log(res)
        }
      })
    } else {
      wx.showToast({
        title: '账号密码错误',
        icon: 'none'
      })
    }
  },
})
