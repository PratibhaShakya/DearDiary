# 🚀 Running DearDiary Locally

Follow these steps to get DearDiary running on your computer with all the AI features enabled.

## 1. Prerequisites
- **Node.js**: Installed on your machine.
- **MongoDB**: Installed locally or a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cloud connection string.

## 2. Install Dependencies
Open your project folder in a terminal and run:
```bash
npm install
```

## 3. Configure Environment Variables
1. Find the file named `.env.example`.
2. Create a copy of it and rename the copy to `.env`.
3. Open `.env` in your editor and fill in the values:
   - `MONGO_URI`: Use `mongodb://127.0.0.1:27017/deardiary` for local database.
   - `JWT_SECRET`: Any random long text (used for login security).
   - **`GEMINI_API_KEY`**: Get your free key from [Google AI Studio](https://aistudio.google.com/). **This is required for the chatbot and auto-tagging to work.**

## 4. Run the Project
You can now start the server:

**For Development (auto-restarts on change):**
```bash
npm run dev
```

**For Production Style:**
```bash
npm start
```

## 5. View the App
Once the terminal says `🚀 Server running on http://localhost:5000`, open your browser and go to:
[http://localhost:5000](http://localhost:5000)

---

## 🛠️ Troubleshooting AI Features
If the Companion isn't replying or tags aren't appearing:
1. Check that your `GEMINI_API_KEY` in the `.env` file is correct.
2. Ensure you have restarted the server after saving the `.env` file.
3. Check the terminal for any "AI Classification Error" or "AI Chat Error" messages.

## 🗃️ Troubleshooting Database
If you see "MongoDB Connection Error":
- Ensure MongoDB is installed and running.
- In Windows, you can usually start it by running `mongod` in a terminal or ensuring the "MongoDB" Service is started in Task Manager.
