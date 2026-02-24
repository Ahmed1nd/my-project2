const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, { 
    cors: { origin: "*" } 
});

// الربط بقاعدة البيانات اللي على جهازك (Local)
// دي النسخة اللي أنت لسه منزلها في الـ Downloads
const dbURI = 'mongodb://127.0.0.1:27017/whatsapp_db';

mongoose.connect(dbURI)
  .then(() => {
    console.log("*********************************************");
    console.log("🔥 مبروك يا أحمد.. تم الاتصال بنجاح بقاعدة البيانات!");
    console.log("🚀 السيرفر جاهز لاستقبال رسائل الصحاب");
    console.log("*********************************************");
  })
  .catch(err => {
    console.log("❌ فيه مشكلة.. اتأكد إنك سطبت MongoDB المنسوب في الـ Downloads");
    console.error(err);
  });

// شكل الرسالة (Schema)
const Message = mongoose.model('Message', { 
    user: String, 
    text: String, 
    time: { type: Date, default: Date.now } 
});

io.on('connection', async (socket) => {
  console.log('✅ مستخدم جديد دخل الشات');

  // جلب الرسائل القديمة أول ما حد يفتح
  const oldMessages = await Message.find().sort({ time: 1 });
  socket.emit('previous_messages', oldMessages);

  // استقبال رسالة جديدة
  socket.on('send_message', async (data) => {
    const newMessage = new Message(data);
    await newMessage.save(); // حفظ الرسالة
    io.emit('receive_message', data); // إرسالها للكل
  });

  socket.on('disconnect', () => {
    console.log('❌ مستخدم خرج من الشات');
  });
});

const PORT = 5000;
server.listen(PORT, () => console.log(`🚀 Server is running on http://localhost:${PORT}`));