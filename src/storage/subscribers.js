const fs = require("fs/promises");
const path = require("path");

class SubscriberStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.ready = this.ensureFile();
  }

  async ensureFile() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });

    try {
      await fs.access(this.filePath);
    } catch (error) {
      await fs.writeFile(
        this.filePath,
        JSON.stringify({ chatIds: [] }, null, 2),
        "utf8"
      );
    }
  }

  async readAll() {
    await this.ready;

    try {
      const raw = await fs.readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw);

      if (!Array.isArray(parsed.chatIds)) {
        return [];
      }

      return parsed.chatIds.map((chatId) => String(chatId));
    } catch (error) {
      return [];
    }
  }

  async writeAll(chatIds) {
    await this.ready;

    const uniqueChatIds = [...new Set(chatIds.map((chatId) => String(chatId)))];

    await fs.writeFile(
      this.filePath,
      JSON.stringify({ chatIds: uniqueChatIds }, null, 2),
      "utf8"
    );

    return uniqueChatIds;
  }

  async add(chatId) {
    const subscribers = await this.readAll();
    subscribers.push(String(chatId));
    return this.writeAll(subscribers);
  }

  async remove(chatId) {
    const targetId = String(chatId);
    const subscribers = await this.readAll();
    return this.writeAll(subscribers.filter((value) => value !== targetId));
  }

  async seed(chatIds) {
    if (!chatIds.length) {
      return this.readAll();
    }

    const subscribers = await this.readAll();
    return this.writeAll([...subscribers, ...chatIds]);
  }
}

module.exports = {
  SubscriberStore,
};

