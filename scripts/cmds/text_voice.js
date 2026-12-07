
const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

// 🔒 Author Lock
const LOCKED_AUTHOR = "Farhan-Khan (🔒 Do Not Change)";

// 📂 Global Control File
const controlFile = path.join(__dirname, "cache", "control.json");
const cacheDir = path.join(__dirname, "cache", "voices");

module.exports = {
  config: {
    name: "text_voice",
    version: "5.1.0",
    author: "Farhan-Khan (🔒 Do Not Change)",
    countDown: 1,
    role: 0,
    shortDescription: "Voice + React + Seen + Global Control",
    longDescription: "Auto voice + react + seen + ON/OFF system",
    category: "system"
  },

  onStart: async function () {
    if (module.exports.config.author !== LOCKED_AUTHOR) {
      console.error("❌ Author changed! Script stopped.");
      process.exit(1);
    }

    fs.ensureDirSync(path.dirname(controlFile));
    fs.ensureDirSync(cacheDir);

    if (!fs.existsSync(controlFile)) {
      fs.writeJsonSync(controlFile, { active: true });
    }
  },

  onChat: async function ({ event, api, message }) {
    if (!event.body || !event.messageID) return;

    const inputRaw = event.body.trim();
    const input = inputRaw.toLowerCase();

    // 📂 Load Global Status
    let status = true;

    try {
      if (fs.existsSync(controlFile)) {
        const data = fs.readJsonSync(controlFile);
        status = data.active === true;
      }
    } catch (error) {
      console.error("Control File Error:", error);
      status = true;
    }

    // 🔘 OFF Command
    if (input === "/autoreact off") {
      fs.writeJsonSync(controlFile, { active: false });
      return message.reply("❌ Auto React & Seen OFF (All Groups)");
    }

    // 🔘 ON Command
    if (input === "/autoreact on") {
      fs.writeJsonSync(controlFile, { active: true });
      return message.reply("✅ Auto React & Seen ON (All Groups)");
    }

    // ❌ Ignore Prefix Commands
    const prefixes = ["/", "!", "#"];

    if (prefixes.some(p => inputRaw.startsWith(p))) return;

    // 👀 Auto Seen
    if (status) {
      try {
        api.markAsRead(event.threadID);
      } catch (error) {
        console.error("Seen Error:", error);
      }
    }

    // 😆 Auto React
    if (status) {
      try {
        const reactions = ["👍", "😆", "🔥", "❤️", "😎"];

        const randomReact =
          reactions[Math.floor(Math.random() * reactions.length)];

        api.setMessageReaction(
          randomReact,
          event.messageID,
          () => {},
          true
        );
      } catch (error) {
        console.error("React Error:", error);
      }
    }

    // 🎵 Voice Map
    const voiceMap = {
      "চুদি": ["https://files.catbox.moe/ecgpak.mp4"],
      "cudi": ["https://files.catbox.moe/ecgpak.mp4"],
      "chudi": ["https://files.catbox.moe/ecgpak.mp4"],

      "magi": ["https://files.catbox.moe/ecgpak.mp4"],
      "মাগি": ["https://files.catbox.moe/ecgpak.mp4"],

      "খানকি": ["https://files.catbox.moe/ecgpak.mp4"],
      "khanki": ["https://files.catbox.moe/ecgpak.mp4"],

      "farhan": ["https://files.catbox.moe/tvpfee.mp3"],
      "ফারহান": ["https://files.catbox.moe/tvpfee.mp3"],

      "sizuka": ["https://files.catbox.moe/3u6shs.mp3"],
      "sizu": ["https://files.catbox.moe/3u6shs.mp3"],
      "সিজুকা": ["https://files.catbox.moe/3u6shs.mp3"],

      // 🌙 Good Night - Random Voice
      "good night": [
        "https://files.catbox.moe/i29m4q.mp3",
        "https://files.catbox.moe/ujhraa.mp3"
      ],

      "গুড নাইট": [
        "https://files.catbox.moe/i29m4q.mp3",
        "https://files.catbox.moe/ujhraa.mp3"
      ],

      "good morning": ["https://files.catbox.moe/8gzqx5.mp3"],
      "গুড মর্নিং": ["https://files.catbox.moe/8gzqx5.mp3"],

      "i love you": ["https://files.catbox.moe/y3fk8i.mp3"],
      "love you": ["https://files.catbox.moe/y3fk8i.mp3"],

      "@everyone": ["https://files.catbox.moe/3u6shs.mp3"],

      "bye": ["https://files.catbox.moe/fdqh2m.mp3"],
      "by": ["https://files.catbox.moe/fdqh2m.mp3"],
      "বাই": ["https://files.catbox.moe/fdqh2m.mp3"],
      "বায়": ["https://files.catbox.moe/fdqh2m.mp3"]
    };

    // 🔍 STRICT WORD MATCH
    for (const key of Object.keys(voiceMap)) {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const pattern = new RegExp(
        `(^|\\s)${escapedKey}(\\s|$)`,
        "i"
      );

      if (!pattern.test(inputRaw)) continue;

      // 🎲 Random Voice Selection
      const urls = voiceMap[key];
      const audioUrl = urls[Math.floor(Math.random() * urls.length)];

      // 📂 File Extension
      const extension =
        audioUrl.split("?")[0].split(".").pop() || "mp3";

      // 📂 Cache File
      const fileName =
        Buffer.from(key + audioUrl).toString("hex") + "." + extension;

      const filePath = path.join(cacheDir, fileName);

      try {
        fs.ensureDirSync(cacheDir);

        // ⚡ Use Cached Voice
        if (fs.existsSync(filePath)) {
          return await message.reply({
            attachment: fs.createReadStream(filePath)
          });
        }

        // 🌐 Download Voice
        const response = await axios.get(audioUrl, {
          responseType: "arraybuffer",
          timeout: 30000
        });

        const audioBuffer = Buffer.from(response.data);

        if (!audioBuffer.length) {
          throw new Error("Downloaded audio is empty");
        }

        fs.writeFileSync(filePath, audioBuffer);

        // 🎵 Send Voice
        return await message.reply({
          attachment: fs.createReadStream(filePath)
        });

      } catch (error) {
        console.error("Voice Error:", error.message);
      }

      break;
    }
  }
};
